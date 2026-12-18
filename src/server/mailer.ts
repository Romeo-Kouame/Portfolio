import 'server-only';
import { ImapFlow } from 'imapflow';
import nodemailer from 'nodemailer';

export interface Mail {
  to: string;
  subject: string;
  html: string;
  text: string;
  replyTo?: { name: string; address: string };
}

// Resend when its key is set (better delivery, its own sending domain),
// otherwise the Gmail account. Neither configured: the form says so.
export function mailerConfigured(): boolean {
  return Boolean((process.env.RESEND_API_KEY && process.env.RESEND_FROM) || (process.env.GMAIL_USER && process.env.GMAIL_APP_PASSWORD));
}

/** Where messages from the form are delivered. */
export function ownerAddress(): string {
  return process.env.CONTACT_EMAIL || process.env.GMAIL_USER || '';
}

export interface InboxMail extends Mail {
  /** Who the message shows as coming from in the inbox. */
  from: { name: string; address: string };
}

/**
 * Puts a message straight into the owner's Gmail inbox, shown as coming from the
 * person who wrote it. Sent from the owner's own address, Gmail would label it « moi ».
 * Applies only when messages go to that Gmail account; false when it does not.
 */
export async function placeInInbox(mail: InboxMail): Promise<boolean> {
  const user = process.env.GMAIL_USER;
  const pass = process.env.GMAIL_APP_PASSWORD;
  if (!user || !pass || mail.to.toLowerCase() !== user.toLowerCase()) return false;

  // The same message nodemailer would send, written out instead of sent.
  const writer = nodemailer.createTransport({ streamTransport: true, buffer: true, newline: 'windows' });
  const written = await writer.sendMail({
    from: mail.from,
    to: mail.to,
    replyTo: mail.replyTo,
    subject: mail.subject,
    date: new Date(),
    textEncoding: 'base64',
    text: mail.text,
    html: mail.html,
  });

  const client = new ImapFlow({
    host: 'imap.gmail.com',
    port: 993,
    secure: true,
    auth: { user, pass },
    logger: false,
    connectionTimeout: 8000,
    greetingTimeout: 8000,
    socketTimeout: 15000,
  });
  await client.connect();
  try {
    // No flag: it arrives unread, like any new message.
    await client.append('INBOX', written.message as Buffer, [], new Date());
  } finally {
    await client.logout().catch(() => client.close());
  }
  return true;
}

export async function sendMail(mail: Mail): Promise<void> {
  const resendKey = process.env.RESEND_API_KEY;
  const resendFrom = process.env.RESEND_FROM;
  if (resendKey && resendFrom) {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${resendKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: resendFrom,
        to: [mail.to],
        subject: mail.subject,
        html: mail.html,
        text: mail.text,
        reply_to: mail.replyTo ? `${mail.replyTo.name} <${mail.replyTo.address}>` : undefined,
      }),
    });
    if (!res.ok) throw new Error(`Resend answered ${res.status}`);
    return;
  }

  const user = process.env.GMAIL_USER;
  const pass = process.env.GMAIL_APP_PASSWORD;
  if (!user || !pass) throw new Error('No mail provider configured.');
  const transporter = nodemailer.createTransport({ service: 'gmail', auth: { user, pass } });
  await transporter.sendMail({
    from: { name: 'Portfolio de Roméo Kouamé', address: user },
    to: mail.to,
    replyTo: mail.replyTo,
    subject: mail.subject,
    // UTF-8 sent as base64: accents survive every mail client.
    textEncoding: 'base64',
    text: mail.text,
    html: mail.html,
  });
}
