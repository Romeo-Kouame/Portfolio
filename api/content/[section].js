const { getSection, setSection } = require('../_lib/db');
const { isValidSection, isListSection } = require('../_lib/sections');
const { requireAuth } = require('../_lib/auth');

module.exports = async (req, res) => {
    const { section } = req.query;

    if (!isValidSection(section)) {
        res.status(404).json({ error: `Section inconnue: ${section}` });
        return;
    }

    if (req.method === 'GET') {
        try {
            const data = await getSection(section);
            res.status(200).json({ data });
        } catch (err) {
            res.status(500).json({ error: err.message || 'Erreur serveur.' });
        }
        return;
    }

    if (req.method === 'PUT') {
        if (!(await requireAuth(req, res))) return;

        const { data } = req.body || {};
        if (data === undefined) {
            res.status(400).json({ error: 'Champ "data" manquant.' });
            return;
        }
        if (isListSection(section) && !Array.isArray(data)) {
            res.status(400).json({ error: `"${section}" doit être une liste.` });
            return;
        }
        if (!isListSection(section) && (typeof data !== 'object' || data === null || Array.isArray(data))) {
            res.status(400).json({ error: `"${section}" doit être un objet.` });
            return;
        }

        try {
            await setSection(section, data);
            res.status(200).json({ ok: true });
        } catch (err) {
            res.status(500).json({ error: err.message || 'Erreur serveur.' });
        }
        return;
    }

    res.status(405).json({ error: 'Méthode non autorisée.' });
};
