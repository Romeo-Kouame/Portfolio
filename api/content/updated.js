const { getSql, ensureSchema } = require('../_lib/db');

// Date the public content was last saved from the admin. The visit counter
// lives in the same table but is not content, so it is left out.
module.exports = async (req, res) => {
    if (req.method !== 'GET') {
        res.status(405).json({ error: 'Méthode non autorisée.' });
        return;
    }
    try {
        const sql = getSql();
        await ensureSchema();
        const rows = await sql`
            SELECT max(updated_at) AS updated_at
            FROM content_sections
            WHERE section_key <> 'stats'
        `;
        const updatedAt = rows[0] && rows[0].updated_at ? new Date(rows[0].updated_at).toISOString() : null;
        res.setHeader('Cache-Control', 'public, max-age=300');
        res.status(200).json({ updatedAt });
    } catch (err) {
        res.status(500).json({ error: 'Erreur serveur.' });
    }
};
