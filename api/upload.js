const { put } = require('@vercel/blob');
const { requireAuth } = require('./_lib/auth');

const MAX_SIZE_BYTES = 8 * 1024 * 1024; // 8 MB

// Only what the admin needs: pictures, icons and the CV. HTML and everything
// else are refused. SVG stays allowed for skill icons: Blob serves files from
// its own domain, so a script inside one cannot reach this site's session.
const ALLOWED_TYPES = {
    'image/svg+xml': 'svg',
    'image/jpeg': 'jpg',
    'image/png': 'png',
    'image/webp': 'webp',
    'image/avif': 'avif',
    'image/gif': 'gif',
    'application/pdf': 'pdf',
};

// "Mon CV (v2).PDF" -> "mon-cv-v2.pdf", with the extension the type implies.
function safeFilename(raw, extension) {
    let name = '';
    try {
        name = decodeURIComponent(String(raw || ''));
    } catch (err) {
        name = String(raw || '');
    }
    const base = name
        .replace(/\.[^.]*$/, '')
        .normalize('NFD')
        .replace(/[̀-ͯ]/g, '')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '')
        .slice(0, 60);
    return `${base || 'fichier'}.${extension}`;
}

// Counts the bytes as they arrive: Content-Length can be absent or false.
async function readLimited(req, limit) {
    const chunks = [];
    let size = 0;
    for await (const chunk of req) {
        size += chunk.length;
        if (size > limit) return null;
        chunks.push(chunk);
    }
    return Buffer.concat(chunks);
}

module.exports = async (req, res) => {
    if (req.method !== 'POST') {
        res.status(405).json({ error: 'Méthode non autorisée.' });
        return;
    }

    if (!(await requireAuth(req, res))) return;

    const contentType = String(req.headers['content-type'] || '').split(';')[0].trim().toLowerCase();
    const extension = ALLOWED_TYPES[contentType];
    if (!extension) {
        res.status(415).json({ error: 'Type de fichier refusé (JPEG, PNG, WebP, AVIF, GIF, SVG ou PDF).' });
        return;
    }

    if (Number(req.headers['content-length'] || 0) > MAX_SIZE_BYTES) {
        res.status(413).json({ error: 'Fichier trop volumineux (8 Mo max).' });
        return;
    }

    try {
        const body = await readLimited(req, MAX_SIZE_BYTES);
        if (!body) {
            res.status(413).json({ error: 'Fichier trop volumineux (8 Mo max).' });
            return;
        }
        const blob = await put(safeFilename(req.headers['x-filename'], extension), body, {
            access: 'public',
            addRandomSuffix: true,
            contentType,
        });
        res.status(200).json({ url: blob.url });
    } catch (err) {
        res.status(500).json({ error: "Échec de l'upload." });
    }
};

module.exports.config = {
    api: {
        bodyParser: false,
    },
};
