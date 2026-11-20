const { put } = require('@vercel/blob');
const { requireAuth } = require('./_lib/auth');

const MAX_SIZE_BYTES = 8 * 1024 * 1024; // 8 MB

module.exports = async (req, res) => {
    if (req.method !== 'POST') {
        res.status(405).json({ error: 'Méthode non autorisée.' });
        return;
    }

    if (!(await requireAuth(req, res))) return;

    const filename = req.headers['x-filename'];
    if (!filename) {
        res.status(400).json({ error: 'En-tête x-filename manquant.' });
        return;
    }

    const contentLength = Number(req.headers['content-length'] || 0);
    if (contentLength > MAX_SIZE_BYTES) {
        res.status(413).json({ error: 'Fichier trop volumineux (8 Mo max).' });
        return;
    }

    try {
        const blob = await put(filename, req, {
            access: 'public',
            addRandomSuffix: true,
        });
        res.status(200).json({ url: blob.url });
    } catch (err) {
        res.status(500).json({ error: err.message || "Échec de l'upload." });
    }
};

module.exports.config = {
    api: {
        bodyParser: false,
    },
};
