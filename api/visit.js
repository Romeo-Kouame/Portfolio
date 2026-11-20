const { getSection, incrementVisitCount } = require('./_lib/db');
const { requireAuth } = require('./_lib/auth');

module.exports = async (req, res) => {
    if (req.method === 'POST') {
        try {
            const data = await incrementVisitCount();
            res.status(200).json({ visitCount: data.visitCount });
        } catch (err) {
            res.status(500).json({ error: err.message || 'Erreur serveur.' });
        }
        return;
    }

    if (req.method === 'GET') {
        if (!(await requireAuth(req, res))) return;
        try {
            const data = await getSection('stats');
            res.status(200).json({ visitCount: (data && data.visitCount) || 0 });
        } catch (err) {
            res.status(500).json({ error: err.message || 'Erreur serveur.' });
        }
        return;
    }

    res.status(405).json({ error: 'Méthode non autorisée.' });
};
