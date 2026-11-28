const { getSection, incrementVisitCount } = require('./_lib/db');
const { requireAuth } = require('./_lib/auth');
const { hit } = require('./_lib/rateLimit');

// One counted visit per address per 12 hours, whatever the client sends.
const VISIT_WINDOW_SEC = 12 * 60 * 60;

module.exports = async (req, res) => {
    if (req.method === 'POST') {
        try {
            const visit = await hit(req, 'visit', 1, VISIT_WINDOW_SEC);
            if (!visit.limited) await incrementVisitCount();
            res.status(204).end();
        } catch (err) {
            res.status(500).json({ error: 'Erreur serveur.' });
        }
        return;
    }

    if (req.method === 'GET') {
        if (!(await requireAuth(req, res))) return;
        try {
            const data = await getSection('stats');
            res.status(200).json({ visitCount: (data && data.visitCount) || 0 });
        } catch (err) {
            res.status(500).json({ error: 'Erreur serveur.' });
        }
        return;
    }

    res.status(405).json({ error: 'Méthode non autorisée.' });
};
