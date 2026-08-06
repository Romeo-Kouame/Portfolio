const { getSql, ensureSchema } = require('../_lib/db');
const { SECTIONS } = require('../_lib/sections');

module.exports = async (req, res) => {
    if (req.method !== 'GET') {
        res.status(405).json({ error: 'Méthode non autorisée.' });
        return;
    }

    try {
        const sql = getSql();
        await ensureSchema();
        const rows = await sql`SELECT section_key, data FROM content_sections`;
        const result = {};
        for (const row of rows) {
            result[row.section_key] = row.data;
        }
        // Sections never saved yet simply come back as null; the frontend/admin falls back to defaults.
        for (const key of Object.keys(SECTIONS)) {
            if (!(key in result)) result[key] = null;
        }
        res.status(200).json({ data: result });
    } catch (err) {
        res.status(500).json({ error: err.message || 'Erreur serveur.' });
    }
};
