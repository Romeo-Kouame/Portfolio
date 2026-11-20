const { requireAuth, createSessionCookie } = require('../_lib/auth');
const { MIN_LENGTH, verifyAdminPassword, setAdminPassword } = require('../_lib/password');

// Changes the admin password. Requires an open session AND the current
// password, so a forgotten open tab is not enough to take over the account.
module.exports = async (req, res) => {
    try {
        if (req.method !== 'POST') {
            res.status(405).json({ error: 'Méthode non autorisée.' });
            return;
        }

        if (!(await requireAuth(req, res))) return;

        const { currentPassword, newPassword } = req.body || {};
        if (!(await verifyAdminPassword(currentPassword))) {
            res.status(401).json({ error: 'Mot de passe actuel incorrect.' });
            return;
        }
        if (typeof newPassword !== 'string' || newPassword.length < MIN_LENGTH) {
            res.status(400).json({ error: `Le nouveau mot de passe doit faire au moins ${MIN_LENGTH} caractères.` });
            return;
        }

        await setAdminPassword(newPassword);
        // Old sessions are now invalid; give this one a fresh cookie.
        res.setHeader('Set-Cookie', await createSessionCookie());
        res.status(200).json({ ok: true });
    } catch (err) {
        res.status(500).json({ error: 'Erreur serveur.' });
    }
};
