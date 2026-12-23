import { after } from 'next/server';
import { headerData } from '@/data/defaults';
import { isTopic, topicName, CONTACT_LIMITS, DETAILS_ROOM } from '@/lib/contact';
import { buildAutoReply, buildEmail } from '@/server/email';
import { jsonError, readJson } from '@/server/http';
import { mailerConfigured, ownerAddress, placeInInbox, sendMail } from '@/server/mailer';
import { markMailed, storeMessage } from '@/server/messages';
import { pushNewMessage } from '@/server/notify';
import { hit, tooMany } from '@/server/rateLimit';
import { reportError } from '@/server/report';
import { verifyTurnstile } from '@/server/turnstile';

// 5 messages per address per hour keeps the form from becoming a relay.
const MAX_MESSAGES = 5;
const WINDOW_SEC = 60 * 60;
const LIMITS = CONTACT_LIMITS;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type Body = {
  name: string;
  email: string;
  phone: string;
  topic: string;
  message: string;
  website: string;
  lang: string;
  'cf-turnstile-response': string;
};

const ERRORS = {
  fr: {
    required: 'Nom, e-mail et message sont requis.',
    email: 'Adresse e-mail invalide.',
    long: 'Message trop long.',
    captcha: 'La vérification anti-spam a échoué. Réessayez.',
    tooMany: 'Trop de messages envoyés. Réessayez plus tard.',
    failed: 'Le message n’a pas pu être envoyé. Écrivez-moi directement par e-mail ou WhatsApp.',
  },
  en: {
    required: 'Name, email and message are required.',
    email: 'This email address is not valid.',
    long: 'This message is too long.',
    captcha: 'The spam check failed. Please try again.',
    tooMany: 'Too many messages sent. Please try again later.',
    failed: 'The message could not be sent. Please reach me directly by email or WhatsApp.',
  },
};

const text = (value: unknown) => (typeof value === 'string' ? value.trim() : '');
const reason = (error: unknown) => (error instanceof Error ? error.message : String(error));

export async function POST(request: Request) {
  const body = (await readJson<Body>(request)) || {};
  const lang = body.lang === 'en' ? 'en' : 'fr';
  const say = ERRORS[lang];
  // Honeypot: only bots fill the hidden field. Answer as if sent.
  if (body.website) return Response.json({ ok: true });

  const name = text(body.name).replace(/[\r\n]+/g, ' ');
  const email = text(body.email);
  const phone = text(body.phone);
  const message = text(body.message);
  const topic = isTopic(body.topic) ? body.topic : '';
  if (!name || !email || !message) return jsonError(400, say.required);
  if (!EMAIL_PATTERN.test(email)) return jsonError(400, say.email);
  if (name.length > LIMITS.name || email.length > LIMITS.email || phone.length > LIMITS.phone || message.length > LIMITS.message + DETAILS_ROOM) {
    return jsonError(400, say.long);
  }

  const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || null;
  if (!(await verifyTurnstile(body['cf-turnstile-response'], ip))) return jsonError(400, say.captcha);

  // Counted only once the message is valid, so typos don't use up the quota.
  // If the counter itself is unreachable, the message still goes through.
  try {
    const sent = await hit(request, 'contact', MAX_MESSAGES, WINDOW_SEC);
    if (sent.limited) return tooMany(sent.retryAfter, say.tooMany);
  } catch {
    // fail open
  }

  // Kept in /admin first. Either the copy or the e-mail is enough for the
  // message to have arrived; it is only refused when both fail.
  let stored: number | null = null;
  try {
    stored = await storeMessage({ name, email, phone, topic, message, lang });
  } catch (error) {
    await reportError({ source: 'server', message: `Contact message not stored: ${reason(error)}`, url: '/api/contact' });
  }

  let mailed = false;
  if (mailerConfigured()) {
    try {
      const { html, text: plain } = buildEmail({ name, email, phone, message, topic: topicName(topic, 'fr') });
      const replyTo = { name, address: email };
      // In the inbox, the person is the sender (« · portfolio » says it came through the
      // form: anyone can type any name there); the subject is just why they write.
      let placed = false;
      try {
        placed = await placeInInbox({
          to: ownerAddress(),
          from: { name: `${name} · portfolio`, address: email },
          replyTo,
          subject: topic ? topicName(topic, 'fr') : 'Nouveau message',
          html,
          text: plain,
        });
      } catch (error) {
        await reportError({ source: 'server', message: `Contact message not placed in the inbox, sent instead: ${reason(error)}`, url: '/api/contact' });
      }
      if (!placed) {
        const subject = topic ? `${topicName(topic, 'fr')} : message de ${name}` : `Nouveau message de ${name}`;
        await sendMail({ to: ownerAddress(), replyTo, subject, html, text: plain });
      }
      mailed = true;
    } catch (error) {
      await reportError({ source: 'server', message: `Contact e-mail not sent: ${reason(error)}`, url: '/api/contact' });
    }
  }
  if (stored === null && !mailed) return jsonError(502, say.failed);

  // A buzz on the owner's phone, once the visitor already has the answer.
  // If the e-mail did not leave, the buzz says so: the message waits in the admin only.
  const mailFailed = mailerConfigured() && !mailed;
  after(() => pushNewMessage(new URL('/admin', request.url).toString(), mailFailed).catch(() => undefined));

  if (mailed) {
    if (stored !== null) await markMailed(stored).catch(() => undefined);
    // The acknowledgement is a courtesy: if it fails, the message itself still arrived.
    if (process.env.CONTACT_AUTOREPLY !== 'off') {
      try {
        const reply = buildAutoReply(lang, headerData.name);
        await sendMail({ to: email, subject: reply.subject, html: reply.html, text: reply.text });
      } catch {
        // ignored
      }
    }
  }
  return Response.json({ ok: true });
}
