const { createSessionCookie } = require('../_lib/auth');
const { verifyAdminPassword } = require('../_lib/password');
const { hit, reset, tooMany } = require('../_lib/rateLimit');

// 5 attempts per address per 15 minutes; a successful login clears the count.
const MAX_ATTEMPTS = 5;
const WINDOW_SEC = 15 * 60;

module.exports = async (req, res) => {
    try {
        if (req.method !== 'POST') {
            res.status(405).json({ error: 'Méthode non autorisée.' });
            return;
        }

        const attempt = await hit(req, 'login', MAX_ATTEMPTS, WINDOW_SEC);
        if (attempt.limited) {
            tooMany(res, attempt.retryAfter, 'Trop de tentatives. Réessayez dans quelques minutes.');
            return;
        }

        const { password } = req.body || {};
        if (!(await verifyAdminPassword(password))) {
            res.status(401).json({ error: 'Mot de passe incorrect.' });
            return;
        }

        await reset(req, 'login');
        res.setHeader('Set-Cookie', await createSessionCookie());
        res.status(200).json({ ok: true });
    } catch (err) {
        res.status(500).json({ error: 'Erreur serveur.' });
    }
};
