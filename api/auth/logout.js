const { clearSessionCookie } = require('../_lib/auth');

module.exports = async (req, res) => {
    if (req.method !== 'POST') {
        res.status(405).json({ error: 'Méthode non autorisée.' });
        return;
    }
    res.setHeader('Set-Cookie', clearSessionCookie());
    res.status(200).json({ ok: true });
};
