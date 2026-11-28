const nodemailer = require('nodemailer');
const { hit, tooMany } = require('./_lib/rateLimit');

// 5 messages per address per hour keeps the Gmail account from becoming a relay.
const MAX_MESSAGES = 5;
const WINDOW_SEC = 60 * 60;
const LIMITS = { name: 120, email: 254, phone: 40, message: 5000 };
const SITE_URL = 'https://romeo-kouame.vercel.app';

// The site's Swiss palette, written out for email clients (no CSS variables there).
const C = { paper: '#f2f2f0', white: '#ffffff', ink: '#0a0a0a', soft: '#5a5a5a', rule: '#d6d6d2', red: '#e30613' };
const FONT = "'Helvetica Neue',Helvetica,Arial,sans-serif";

function escapeHtml(str) {
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function receivedAt() {
    try {
        return new Date().toLocaleString('fr-FR', {
            timeZone: 'Africa/Abidjan',
            dateStyle: 'full',
            timeStyle: 'short',
        });
    } catch (err) {
        return new Date().toISOString();
    }
}

// One labelled row of the details table, separated by a hairline like the site's grid.
function row(label, valueHtml) {
    return `<tr>
              <td style="padding:14px 0;border-top:1px solid ${C.rule};width:96px;vertical-align:top;font-family:${FONT};font-size:12px;line-height:1.5;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:${C.soft};">${label}</td>
              <td style="padding:14px 0;border-top:1px solid ${C.rule};vertical-align:top;font-family:${FONT};font-size:16px;line-height:1.5;color:${C.ink};word-break:break-word;">${valueHtml}</td>
            </tr>`;
}

function button(href, label, primary) {
    const bg = primary ? C.red : C.white;
    const fg = primary ? C.white : C.ink;
    const border = primary ? C.red : C.ink;
    return `<a href="${href}" style="display:inline-block;margin:0 8px 8px 0;padding:14px 22px;background:${bg};border:2px solid ${border};color:${fg};font-family:${FONT};font-size:15px;line-height:1;font-weight:700;text-decoration:none;">${label}</a>`;
}

function buildEmail({ name, email, phone, message }) {
    const firstName = name.split(/\s+/)[0];
    const safeName = escapeHtml(name);
    const safeFirst = escapeHtml(firstName);
    const safeEmail = escapeHtml(email);
    const safePhone = escapeHtml(phone);
    const safeMessage = escapeHtml(message).replace(/\r?\n/g, '<br>');
    const date = receivedAt();
    const replyHref = escapeHtml(
        `mailto:${email}?subject=${encodeURIComponent('Re : votre message sur mon portfolio')}`
    );
    const digits = phone.replace(/[^\d+]/g, '');
    const waDigits = digits.replace(/^\+/, '').replace(/^00/, '');

    const rows = [
        row('Nom', safeName),
        row('E-mail', `<a href="mailto:${safeEmail}" style="color:${C.ink};text-decoration:underline;">${safeEmail}</a>`),
        phone ? row('Téléphone', `<a href="tel:${escapeHtml(digits)}" style="color:${C.ink};text-decoration:underline;">${safePhone}</a>`) : '',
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
  <body style="margin:0;padding:0;background:${C.paper};">
    <div style="display:none;max-height:0;overflow:hidden;opacity:0;">${safeName} vous a écrit depuis votre portfolio : ${escapeHtml(message.slice(0, 120))}</div>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:${C.paper};">
      <tr>
        <td align="center" style="padding:32px 12px;">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;background:${C.white};border:2px solid ${C.ink};">
            <tr><td style="height:8px;line-height:8px;font-size:0;background:${C.red};">&nbsp;</td></tr>
            <tr>
              <td style="padding:28px 32px 8px;">
                <p style="margin:0 0 14px;font-family:${FONT};font-size:12px;line-height:1.4;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:${C.soft};">Portfolio — formulaire de contact</p>
                <h1 style="margin:0;font-family:${FONT};font-size:34px;line-height:1.05;font-weight:800;letter-spacing:-.02em;color:${C.ink};">Nouveau message<br>de ${safeName}</h1>
              </td>
            </tr>
            <tr>
              <td style="padding:22px 32px 6px;">
                <div style="font-family:${FONT};font-size:17px;line-height:1.65;color:${C.ink};overflow-wrap:anywhere;">${safeMessage}</div>
              </td>
            </tr>
            <tr>
              <td style="padding:22px 32px 6px;">
                ${buttons}
              </td>
            </tr>
            <tr>
              <td style="padding:14px 32px 28px;">
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-bottom:1px solid ${C.rule};">
                  ${rows}
                </table>
              </td>
            </tr>
            <tr>
              <td style="padding:16px 32px;background:${C.ink};font-family:${FONT};font-size:12px;line-height:1.5;color:#bdbdb8;">
                Répondre à cet e-mail écrit directement à ${safeFirst}.
                · <a href="${SITE_URL}" style="color:${C.white};text-decoration:underline;">romeo-kouame.vercel.app</a>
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
        'Portfolio — formulaire de contact',
        '',
        message,
        '',
        '————————————————',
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

module.exports = async (req, res) => {
    if (req.method !== 'POST') {
        res.status(405).json({ error: 'Méthode non autorisée.' });
        return;
    }

    const gmailUser = process.env.GMAIL_USER;
    const gmailPass = process.env.GMAIL_APP_PASSWORD;
    if (!gmailUser || !gmailPass) {
        res.status(500).json({ error: "L'envoi d'email n'est pas configuré côté serveur." });
        return;
    }

    const { name, email, phone, message, website } = req.body || {};
    // Honeypot: only bots fill the hidden field. Answer as if sent.
    if (website) {
        res.status(200).json({ ok: true });
        return;
    }
    const senderName = typeof name === 'string' ? name.trim() : '';
    const senderEmail = typeof email === 'string' ? email.trim() : '';
    const senderPhone = typeof phone === 'string' ? phone.trim() : '';
    const senderMessage = typeof message === 'string' ? message.trim() : '';
    if (!senderName || !senderEmail || !senderMessage) {
        res.status(400).json({ error: 'Nom, email et message sont requis.' });
        return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(senderEmail)) {
        res.status(400).json({ error: 'Email invalide.' });
        return;
    }
    if (
        senderName.length > LIMITS.name ||
        senderEmail.length > LIMITS.email ||
        senderPhone.length > LIMITS.phone ||
        senderMessage.length > LIMITS.message
    ) {
        res.status(400).json({ error: 'Message trop long.' });
        return;
    }

    // Counted only once the message is valid, so typos don't use up the quota.
    // If the counter itself is unreachable, the message still goes through.
    try {
        const sent = await hit(req, 'contact', MAX_MESSAGES, WINDOW_SEC);
        if (sent.limited) {
            tooMany(res, sent.retryAfter, 'Trop de messages envoyés. Réessayez plus tard.');
            return;
        }
    } catch (err) {
        // fail open
    }

    try {
        const transporter = nodemailer.createTransport({
            service: 'gmail',
            auth: { user: gmailUser, pass: gmailPass },
        });

        const recipient = process.env.CONTACT_EMAIL || gmailUser;
        const subjectName = senderName.replace(/[\r\n]+/g, ' ').trim();
        const { html, text } = buildEmail({
            name: subjectName,
            email: senderEmail,
            phone: senderPhone,
            message: senderMessage,
        });

        await transporter.sendMail({
            from: { name: 'Portfolio de Roméo Kouamé', address: gmailUser },
            to: recipient,
            replyTo: { name: subjectName, address: senderEmail },
            subject: `Nouveau message de ${subjectName}`,
            // UTF-8 (nodemailer's charset) sent as base64: accents survive every mail client.
            textEncoding: 'base64',
            text,
            html,
        });

        res.status(200).json({ ok: true });
    } catch (err) {
        res.status(500).json({ error: "Échec de l'envoi de l'email." });
    }
};
