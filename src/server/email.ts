import 'server-only';
import { SITE_HOST, SITE_URL, TIME_ZONE } from '@/lib/site';

// The site's palette written out for email clients (no CSS variables there):
// a thermal receipt on the kiosk green.
const C = { kiosk: '#0f6b4c', paper: '#f6f7f4', ink: '#1c1a27', soft: '#55526a', rule: '#c9cbc4', stamp: '#5b35d5', lime: '#d8f36a' };
const SANS = "'Helvetica Neue',Helvetica,Arial,sans-serif";
const MONO = "'SFMono-Regular',Menlo,Consolas,'Liberation Mono',monospace";

export interface ContactMessage {
  name: string;
  email: string;
  phone: string;
  message: string;
}

function escapeHtml(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

function receivedAt(): string {
  try {
    return new Date().toLocaleString('fr-FR', { timeZone: TIME_ZONE, dateStyle: 'full', timeStyle: 'short' });
  } catch {
    return new Date().toISOString();
  }
}

// One labelled line of the receipt, separated by a dotted rule.
function row(label: string, valueHtml: string): string {
  return `<tr>
    <td style="padding:12px 0;border-top:1px dashed ${C.rule};width:104px;vertical-align:top;font-family:${MONO};font-size:12px;line-height:1.5;letter-spacing:.06em;text-transform:uppercase;color:${C.soft};">${label}</td>
    <td style="padding:12px 0;border-top:1px dashed ${C.rule};vertical-align:top;font-family:${SANS};font-size:16px;line-height:1.5;color:${C.ink};word-break:break-word;">${valueHtml}</td>
  </tr>`;
}

function button(href: string, label: string, primary: boolean): string {
  const bg = primary ? C.lime : C.paper;
  return `<a href="${href}" style="display:inline-block;margin:0 8px 8px 0;padding:14px 22px;background:${bg};border:2px solid ${C.ink};border-radius:8px;color:${C.ink};font-family:${SANS};font-size:15px;line-height:1;font-weight:700;text-decoration:none;">${label}</a>`;
}

export function buildEmail({ name, email, phone, message }: ContactMessage): { html: string; text: string } {
  const firstName = name.split(/\s+/)[0];
  const safeName = escapeHtml(name);
  const safeFirst = escapeHtml(firstName);
  const safeEmail = escapeHtml(email);
  const safeMessage = escapeHtml(message).replace(/\r?\n/g, '<br>');
  const date = receivedAt();
  const replyHref = escapeHtml(`mailto:${email}?subject=${encodeURIComponent('Re : votre message sur mon portfolio')}`);
  const digits = phone.replace(/[^\d+]/g, '');
  const waDigits = digits.replace(/^\+/, '').replace(/^00/, '');

  const rows = [
    row('Nom', safeName),
    row('E-mail', `<a href="mailto:${safeEmail}" style="color:${C.ink};text-decoration:underline;">${safeEmail}</a>`),
    phone ? row('Téléphone', `<a href="tel:${escapeHtml(digits)}" style="color:${C.ink};text-decoration:underline;">${escapeHtml(phone)}</a>`) : '',
    row('Reçu le', escapeHtml(date)),
  ].join('');

  const buttons = [
    button(replyHref, `Répondre à ${safeFirst}`, true),
    phone && waDigits.length >= 8 ? button(escapeHtml(`https://wa.me/${waDigits}`), 'WhatsApp', false) : '',
    phone ? button(`tel:${escapeHtml(digits)}`, 'Appeler', false) : '',
  ].join('');

  const html = `<!doctype html>
<html lang="fr">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width,initial-scale=1">
    <meta name="color-scheme" content="light only">
    <title>Nouveau message de ${safeName}</title>
  </head>
  <body style="margin:0;padding:0;background:${C.kiosk};">
    <div style="display:none;max-height:0;overflow:hidden;opacity:0;">${safeName} vous a écrit depuis votre portfolio : ${escapeHtml(message.slice(0, 120))}</div>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:${C.kiosk};">
      <tr>
        <td align="center" style="padding:32px 12px;">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;background:${C.paper};">
            <tr>
              <td style="padding:28px 32px 4px;font-family:${MONO};font-size:12px;line-height:1.5;letter-spacing:.08em;text-transform:uppercase;color:${C.soft};">
                Portfolio · formulaire de contact
              </td>
            </tr>
            <tr>
              <td style="padding:6px 32px 0;">
                <h1 style="margin:0;font-family:${SANS};font-size:32px;line-height:1.08;font-weight:800;letter-spacing:-.02em;color:${C.ink};">Nouveau message de ${safeName}</h1>
              </td>
            </tr>
            <tr>
              <td style="padding:22px 32px 6px;">
                <div style="font-family:${SANS};font-size:17px;line-height:1.65;color:${C.ink};overflow-wrap:anywhere;">${safeMessage}</div>
              </td>
            </tr>
            <tr><td style="padding:22px 32px 6px;">${buttons}</td></tr>
            <tr>
              <td style="padding:14px 32px 28px;">
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-bottom:1px dashed ${C.rule};">${rows}</table>
              </td>
            </tr>
            <tr>
              <td style="padding:16px 32px 24px;font-family:${MONO};font-size:12px;line-height:1.6;color:${C.soft};">
                Répondre à cet e-mail écrit directement à ${safeFirst}.<br>
                <a href="${SITE_URL}" style="color:${C.stamp};text-decoration:underline;">${SITE_HOST}</a>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;

  const text = [
    `NOUVEAU MESSAGE DE ${name.toUpperCase()}`,
    'Portfolio · formulaire de contact',
    '',
    message,
    '',
    '----------------',
    `Nom : ${name}`,
    `E-mail : ${email}`,
    phone ? `Téléphone : ${phone}` : null,
    `Reçu le : ${date}`,
    '',
    `Répondez à cet e-mail pour écrire directement à ${firstName}.`,
  ]
    .filter((line) => line !== null)
    .join('\n');

  return { html, text };
}

/**
 * The receipt sent back to the visitor. It never repeats what they typed (not
 * even their name), so the form can't be used to send text to someone else.
 */
export function buildAutoReply(lang: 'fr' | 'en', ownerName: string): { subject: string; html: string; text: string } {
  const fr = lang === 'fr';
  const subject = fr ? 'Votre message est bien arrivé' : 'Your message has arrived';
  const lines = fr
    ? ['Bonjour,', `Votre message est bien arrivé. Je le lis et je vous réponds par e-mail dès que possible.`, `${ownerName}`]
    : ['Hello,', 'Your message has arrived. I will read it and reply by email as soon as I can.', `${ownerName}`];
  const owner = escapeHtml(ownerName);
  const html = `<!doctype html>
<html lang="${lang}">
  <head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light only"><title>${subject}</title></head>
  <body style="margin:0;padding:0;background:${C.kiosk};">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:${C.kiosk};">
      <tr>
        <td align="center" style="padding:32px 12px;">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:520px;background:${C.paper};">
            <tr><td style="padding:28px 32px 4px;font-family:${MONO};font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:${C.soft};">${fr ? 'Accusé de réception' : 'Receipt'}</td></tr>
            <tr><td style="padding:6px 32px 0;"><h1 style="margin:0;font-family:${SANS};font-size:28px;line-height:1.1;font-weight:800;color:${C.ink};">${subject}</h1></td></tr>
            <tr><td style="padding:20px 32px 8px;font-family:${SANS};font-size:17px;line-height:1.6;color:${C.ink};">${escapeHtml(lines[0])}<br><br>${escapeHtml(lines[1])}</td></tr>
            <tr><td style="padding:8px 32px 0;"><span style="display:inline-block;padding:6px 14px;border:3px solid ${C.stamp};border-radius:6px;color:${C.stamp};font-family:${SANS};font-weight:800;letter-spacing:.08em;text-transform:uppercase;transform:rotate(-4deg);">${fr ? 'Reçu' : 'Received'}</span></td></tr>
            <tr><td style="padding:22px 32px 28px;font-family:${MONO};font-size:12px;line-height:1.6;color:${C.soft};border-top:1px dashed ${C.rule};">${owner}<br><a href="${SITE_URL}" style="color:${C.stamp};">${SITE_HOST}</a></td></tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
  const text = [...lines.slice(0, 2), '', lines[2], SITE_URL].join('\n\n');
  return { subject, html, text };
}
