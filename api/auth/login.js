const { createSessionCookie } = require('../_lib/auth');
const { verifyAdminPassword } = require('../_lib/password');

module.exports = async (req, res) => {
    try {
        if (req.method !== 'POST') {
            res.status(405).json({ error: 'Méthode non autorisée.' });
            return;
        }

        const { password } = req.body || {};
        if (!(await verifyAdminPassword(password))) {
            res.status(401).json({ error: 'Mot de passe incorrect.' });
            return;
        }

        res.setHeader('Set-Cookie', await createSessionCookie());
        res.status(200).json({ ok: true });
    } catch (err) {
        res.status(500).json({ error: 'Erreur serveur.' });
    }
};
