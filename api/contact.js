const nodemailer = require('nodemailer');
const { hit, tooMany } = require('./_lib/rateLimit');

// 5 messages per address per hour keeps the Gmail account from becoming a relay.
const MAX_MESSAGES = 5;
const WINDOW_SEC = 60 * 60;
const LIMITS = { name: 120, email: 254, phone: 40, message: 5000 };

function escapeHtml(str) {
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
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
        const safeName = escapeHtml(senderName);
        const safeEmail = escapeHtml(senderEmail);
        const safePhone = escapeHtml(senderPhone);
        const safeMessage = escapeHtml(senderMessage).replace(/\r?\n/g, '<br>');
        const subjectName = senderName.replace(/[\r\n]+/g, ' ').trim();
        const phoneRow = senderPhone
            ? `<tr>
                <td style="padding:12px 16px;color:#64748b;font-size:12px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;vertical-align:top;">Téléphone</td>
                <td style="padding:12px 16px;color:#172033;font-size:14px;line-height:1.5;">${safePhone}</td>
              </tr>`
            : '';

        await transporter.sendMail({
            from: { name: 'Portfolio de Roméo Kouamé', address: gmailUser },
            to: recipient,
            replyTo: senderEmail,
            subject: `Nouveau message portfolio — ${subjectName}`,
            text: [
                'NOUVEAU MESSAGE — PORTFOLIO DE ROMÉO KOUAMÉ',
                '',
                `Nom : ${senderName}`,
                `Email : ${senderEmail}`,
                senderPhone ? `Téléphone : ${senderPhone}` : null,
                '',
                'MESSAGE',
                senderMessage,
                '',
                'Répondez directement à cet email pour contacter la personne.',
            ].filter((line) => line !== null).join('\n'),
            html: `
                <!doctype html>
                <html lang="fr">
                  <head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
                  <body style="margin:0;padding:24px 12px;background:#f1f5f9;font-family:Arial,Helvetica,sans-serif;color:#172033;">
                    <div style="display:none;max-height:0;overflow:hidden;opacity:0;">Nouveau message de ${safeName} via le formulaire de contact.</div>
                    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:640px;margin:0 auto;background:#ffffff;border:1px solid #e2e8f0;border-radius:16px;overflow:hidden;">
                      <tr>
                        <td style="padding:28px 32px;background:#0b1728;border-bottom:4px solid #07809b;">
                          <p style="margin:0 0 8px;color:#67d4e7;font-size:11px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;">Portfolio · Nouveau contact</p>
                          <h1 style="margin:0;color:#ffffff;font-size:23px;line-height:1.3;font-weight:700;">Vous avez reçu un message</h1>
                          <p style="margin:8px 0 0;color:#cbd5e1;font-size:14px;line-height:1.5;">Envoyé par ${safeName} depuis le formulaire du portfolio.</p>
                        </td>
                      </tr>
                      <tr>
                        <td style="padding:26px 32px 12px;">
                          <h2 style="margin:0 0 12px;color:#64748b;font-size:12px;letter-spacing:.08em;text-transform:uppercase;">Coordonnées</h2>
                          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border:1px solid #e2e8f0;border-radius:10px;border-collapse:separate;">
                            <tr>
                              <td style="width:110px;padding:12px 16px;color:#64748b;font-size:12px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;vertical-align:top;">Nom</td>
                              <td style="padding:12px 16px;color:#172033;font-size:14px;line-height:1.5;">${safeName}</td>
                            </tr>
                            <tr style="background:#f8fafc;">
                              <td style="padding:12px 16px;color:#64748b;font-size:12px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;vertical-align:top;">Email</td>
                              <td style="padding:12px 16px;font-size:14px;line-height:1.5;word-break:break-word;"><a href="mailto:${safeEmail}" style="color:#087e9b;text-decoration:none;">${safeEmail}</a></td>
                            </tr>
                            ${phoneRow}
                          </table>
                        </td>
                      </tr>
                      <tr>
                        <td style="padding:16px 32px 30px;">
                          <h2 style="margin:0 0 12px;color:#64748b;font-size:12px;letter-spacing:.08em;text-transform:uppercase;">Message</h2>
                          <div style="padding:18px 20px;border-left:3px solid #07809b;border-radius:0 10px 10px 0;background:#f8fafc;color:#263449;font-size:15px;line-height:1.7;overflow-wrap:anywhere;">${safeMessage}</div>
                          <p style="margin:20px 0 0;font-size:13px;line-height:1.6;color:#64748b;">Vous pouvez répondre directement à cet email pour contacter ${safeName}.</p>
                        </td>
                      </tr>
                    </table>
                    <p style="margin:16px auto 0;max-width:640px;text-align:center;color:#94a3b8;font-size:11px;line-height:1.5;">Notification automatique du formulaire de contact de votre portfolio.</p>
                  </body>
                </html>
            `,
        });

        res.status(200).json({ ok: true });
    } catch (err) {
        res.status(500).json({ error: "Échec de l'envoi de l'email." });
    }
};
