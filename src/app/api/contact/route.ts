import { buildAutoReply, buildEmail } from '@/server/email';
import { jsonError, readJson } from '@/server/http';
import { mailerConfigured, ownerAddress, sendMail } from '@/server/mailer';
import { hit, tooMany } from '@/server/rateLimit';
import { verifyTurnstile } from '@/server/turnstile';
import { headerData } from '@/data/defaults';

// 5 messages per address per hour keeps the form from becoming a relay.
const MAX_MESSAGES = 5;
const WINDOW_SEC = 60 * 60;
const LIMITS = { name: 120, email: 254, phone: 40, message: 5000 };
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type Body = { name: string; email: string; phone: string; message: string; website: string; lang: string; 'cf-turnstile-response': string };

const text = (value: unknown) => (typeof value === 'string' ? value.trim() : '');

export async function POST(request: Request) {
  if (!mailerConfigured()) return jsonError(500, "L'envoi d'e-mail n'est pas configuré côté serveur.");

  const body = (await readJson<Body>(request)) || {};
  // Honeypot: only bots fill the hidden field. Answer as if sent.
  if (body.website) return Response.json({ ok: true });

  const name = text(body.name).replace(/[\r\n]+/g, ' ');
  const email = text(body.email);
  const phone = text(body.phone);
  const message = text(body.message);
  const lang = body.lang === 'en' ? 'en' : 'fr';
  if (!name || !email || !message) return jsonError(400, 'Nom, e-mail et message sont requis.');
  if (!EMAIL_PATTERN.test(email)) return jsonError(400, 'Adresse e-mail invalide.');
  if (name.length > LIMITS.name || email.length > LIMITS.email || phone.length > LIMITS.phone || message.length > LIMITS.message) {
    return jsonError(400, 'Message trop long.');
  }

  const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || null;
  if (!(await verifyTurnstile(body['cf-turnstile-response'], ip))) return jsonError(400, 'La vérification anti-spam a échoué. Réessayez.');

  // Counted only once the message is valid, so typos don't use up the quota.
  // If the counter itself is unreachable, the message still goes through.
  try {
    const sent = await hit(request, 'contact', MAX_MESSAGES, WINDOW_SEC);
    if (sent.limited) return tooMany(sent.retryAfter, 'Trop de messages envoyés. Réessayez plus tard.');
  } catch {
    // fail open
  }

  try {
    const { html, text: plain } = buildEmail({ name, email, phone, message });
    await sendMail({ to: ownerAddress(), replyTo: { name, address: email }, subject: `Nouveau message de ${name}`, html, text: plain });
  } catch {
    return jsonError(500, "Échec de l'envoi de l'e-mail.");
  }

  // The acknowledgement is a courtesy: if it fails, the message itself still arrived.
  if (process.env.CONTACT_AUTOREPLY !== 'off') {
    try {
      const reply = buildAutoReply(lang, headerData.name);
      await sendMail({ to: email, subject: reply.subject, html: reply.html, text: reply.text });
    } catch {
      // ignored
    }
  }
  return Response.json({ ok: true });
}
