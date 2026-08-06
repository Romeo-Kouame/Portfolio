const nodemailer = require('nodemailer');

function escapeHtml(str) {
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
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

    const { name, email, phone, message } = req.body || {};
    if (!name || !email || !message) {
        res.status(400).json({ error: 'Nom, email et message sont requis.' });
        return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        res.status(400).json({ error: 'Email invalide.' });
        return;
    }

    try {
        const transporter = nodemailer.createTransport({
            service: 'gmail',
            auth: { user: gmailUser, pass: gmailPass },
        });

        const recipient = process.env.CONTACT_EMAIL || gmailUser;

        await transporter.sendMail({
            from: `"Portfolio — ${escapeHtml(name)}" <${gmailUser}>`,
            to: recipient,
            replyTo: email,
            subject: `Nouveau message depuis le portfolio — ${name}`,
            html: `
                <p><strong>Nom :</strong> ${escapeHtml(name)}</p>
                <p><strong>Email :</strong> ${escapeHtml(email)}</p>
                ${phone ? `<p><strong>Téléphone :</strong> ${escapeHtml(phone)}</p>` : ''}
                <p><strong>Message :</strong></p>
                <p>${escapeHtml(message).replace(/\n/g, '<br/>')}</p>
            `,
        });

        res.status(200).json({ ok: true });
    } catch (err) {
        res.status(500).json({ error: "Échec de l'envoi de l'email." });
    }
};
