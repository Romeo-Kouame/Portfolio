const jwt = require('jsonwebtoken');
const cookie = require('cookie');

const COOKIE_NAME = 'admin_session';
const SESSION_MAX_AGE = 60 * 60 * 8; // 8 hours

function getSecret() {
    const secret = process.env.SESSION_SECRET || process.env.ADMIN_PASSWORD;
    if (!secret) {
        throw new Error('SESSION_SECRET (or ADMIN_PASSWORD) env var is not set.');
    }
    return secret;
}

function createSessionCookie() {
    const token = jwt.sign({ role: 'admin' }, getSecret(), { expiresIn: SESSION_MAX_AGE });
    return cookie.serialize(COOKIE_NAME, token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        path: '/',
        maxAge: SESSION_MAX_AGE,
    });
}

function clearSessionCookie() {
    return cookie.serialize(COOKIE_NAME, '', {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        path: '/',
        maxAge: 0,
    });
}

function isAuthenticated(req) {
    const cookies = cookie.parse(req.headers.cookie || '');
    const token = cookies[COOKIE_NAME];
    if (!token) return false;
    try {
        jwt.verify(token, getSecret());
        return true;
    } catch (err) {
        return false;
    }
}

function requireAuth(req, res) {
    if (!isAuthenticated(req)) {
        res.status(401).json({ error: 'Non authentifié.' });
        return false;
    }
    return true;
}

module.exports = { createSessionCookie, clearSessionCookie, isAuthenticated, requireAuth };
