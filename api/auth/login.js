const crypto = require('crypto');
const { createSessionCookie } = require('../_lib/auth');

function timingSafeEqual(a, b) {
    const bufA = Buffer.from(String(a));
    const bufB = Buffer.from(String(b));
    if (bufA.length !== bufB.length) {
        // Still run a comparison to avoid leaking length via timing.
        crypto.timingSafeEqual(bufA, bufA);
        return false;
    }
    return crypto.timingSafeEqual(bufA, bufB);
}

module.exports = async (req, res) => {
    try {
        if (req.method !== 'POST') {
            res.status(405).json({ error: 'Méthode non autorisée.' });
            return;
        }

        const adminPassword = process.env.ADMIN_PASSWORD;
        if (!adminPassword) {
            res.status(500).json({ error: "ADMIN_PASSWORD n'est pas configuré côté serveur." });
            return;
        }

        const { password } = req.body || {};
        if (!password || !timingSafeEqual(password, adminPassword)) {
            res.status(401).json({ error: 'Mot de passe incorrect.' });
            return;
        }

        res.setHeader('Set-Cookie', createSessionCookie());
        res.status(200).json({ ok: true });
    } catch (err) {
        // TEMPORARY: surface the real error for debugging (remove after).
        res.status(500).json({ error: err.message, stack: err.stack });
    }
};
