const jwt = require('jsonwebtoken');
const { passwordVersion } = require('./password');

const COOKIE_NAME = 'admin_session';
const SESSION_MAX_AGE = 60 * 60 * 8; // 8 hours

// Hand-rolled cookie serialize/parse (no external "cookie" package): recent
// versions of that package ship ESM-only, which crashes under require() in
// Vercel's Node.js functions. This tiny subset is all we need.
function serializeCookie(name, value, { maxAge } = {}) {
    const parts = [`${name}=${encodeURIComponent(value)}`];
    parts.push('Path=/');
    parts.push('HttpOnly');
    parts.push('SameSite=Strict');
    parts.push('Secure');
    if (maxAge !== undefined) {
        parts.push(`Max-Age=${maxAge}`);
    }
    return parts.join('; ');
}

function parseCookies(header) {
    const result = {};
    if (!header) return result;
    for (const pair of header.split(';')) {
        const idx = pair.indexOf('=');
        if (idx === -1) continue;
        const key = pair.slice(0, idx).trim();
        const value = pair.slice(idx + 1).trim();
        if (key) result[key] = decodeURIComponent(value);
    }
    return result;
}

function getSecret() {
    const secret = process.env.SESSION_SECRET || process.env.ADMIN_PASSWORD;
    if (!secret) {
        throw new Error('SESSION_SECRET (or ADMIN_PASSWORD) env var is not set.');
    }
    return secret;
}

async function createSessionCookie() {
    const pv = await passwordVersion();
    const token = jwt.sign({ role: 'admin', pv }, getSecret(), { expiresIn: SESSION_MAX_AGE });
    return serializeCookie(COOKIE_NAME, token, { maxAge: SESSION_MAX_AGE });
}

function clearSessionCookie() {
    return serializeCookie(COOKIE_NAME, '', { maxAge: 0 });
}

async function isAuthenticated(req) {
    const cookies = parseCookies(req.headers.cookie);
    const token = cookies[COOKIE_NAME];
    if (!token) return false;
    try {
        const payload = jwt.verify(token, getSecret());
        // A token issued before the last password change is no longer valid.
        return payload.pv === (await passwordVersion());
    } catch (err) {
        return false;
    }
}

async function requireAuth(req, res) {
    if (!(await isAuthenticated(req))) {
        res.status(401).json({ error: 'Non authentifié.' });
        return false;
    }
    return true;
}

module.exports = { createSessionCookie, clearSessionCookie, isAuthenticated, requireAuth };
