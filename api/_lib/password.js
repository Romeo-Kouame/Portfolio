const crypto = require('crypto');
const { getSql } = require('./db');

// The admin password can be changed from /admin. Its scrypt hash lives in a
// dedicated table that the public content API never reads. As long as no
// password has been saved there, the ADMIN_PASSWORD env var is used instead.
const SETTING_KEY = 'admin_password_hash';
const MIN_LENGTH = 8;
const SCRYPT_KEYLEN = 64;

const SESSION_SECRET_KEY = 'session_secret';

// Once per warm instance, not on every request.
let settingsReady = null;
function ensureSettingsTable() {
    if (!settingsReady) {
        const sql = getSql();
        settingsReady = sql`
            CREATE TABLE IF NOT EXISTS admin_settings (
                setting_key TEXT PRIMARY KEY,
                value TEXT NOT NULL,
                updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
            )
        `.catch((err) => {
            settingsReady = null;
            throw err;
        });
    }
    return settingsReady;
}

// Key that signs admin sessions. SESSION_SECRET wins when it is set; else a
// random key is created once and kept in the database. It is never derived
// from the password: a leaked token must not let anyone guess the password
// offline, and changing the password must not depend on it.
let sessionSecret = null;
async function getSessionSecret() {
    const fromEnv = process.env.SESSION_SECRET;
    if (fromEnv && fromEnv.length >= 32) return fromEnv;
    if (sessionSecret) return sessionSecret;
    await ensureSettingsTable();
    const sql = getSql();
    const fresh = crypto.randomBytes(48).toString('hex');
    await sql`
        INSERT INTO admin_settings (setting_key, value)
        VALUES (${SESSION_SECRET_KEY}, ${fresh})
        ON CONFLICT (setting_key) DO NOTHING
    `;
    const rows = await sql`SELECT value FROM admin_settings WHERE setting_key = ${SESSION_SECRET_KEY}`;
    sessionSecret = rows[0].value;
    return sessionSecret;
}

function scrypt(password, salt) {
    return new Promise((resolve, reject) => {
        crypto.scrypt(password, salt, SCRYPT_KEYLEN, (err, key) => (err ? reject(err) : resolve(key)));
    });
}

function timingSafeEqualStrings(a, b) {
    const bufA = Buffer.from(String(a));
    const bufB = Buffer.from(String(b));
    if (bufA.length !== bufB.length) {
        crypto.timingSafeEqual(bufA, bufA);
        return false;
    }
    return crypto.timingSafeEqual(bufA, bufB);
}

async function getStoredHash() {
    await ensureSettingsTable();
    const sql = getSql();
    const rows = await sql`SELECT value FROM admin_settings WHERE setting_key = ${SETTING_KEY}`;
    return rows.length > 0 ? rows[0].value : null;
}

async function hashPassword(password) {
    const salt = crypto.randomBytes(16);
    const key = await scrypt(password, salt);
    return `scrypt$${salt.toString('hex')}$${key.toString('hex')}`;
}

async function verifyAgainstHash(password, stored) {
    const [scheme, saltHex, keyHex] = String(stored).split('$');
    if (scheme !== 'scrypt' || !saltHex || !keyHex) return false;
    const key = await scrypt(String(password), Buffer.from(saltHex, 'hex'));
    return crypto.timingSafeEqual(key, Buffer.from(keyHex, 'hex'));
}

async function verifyAdminPassword(password) {
    if (!password) return false;
    const stored = await getStoredHash();
    if (stored) return verifyAgainstHash(password, stored);
    const envPassword = process.env.ADMIN_PASSWORD;
    if (!envPassword) return false;
    return timingSafeEqualStrings(password, envPassword);
}

async function setAdminPassword(newPassword) {
    const hash = await hashPassword(newPassword);
    await ensureSettingsTable();
    const sql = getSql();
    await sql`
        INSERT INTO admin_settings (setting_key, value, updated_at)
        VALUES (${SETTING_KEY}, ${hash}, now())
        ON CONFLICT (setting_key)
        DO UPDATE SET value = ${hash}, updated_at = now()
    `;
}

// Short fingerprint of the current password, put in the session token so a
// password change logs out every session opened with the old one.
async function passwordVersion() {
    const stored = await getStoredHash();
    const source = stored || `env:${process.env.ADMIN_PASSWORD || ''}`;
    return crypto.createHash('sha256').update(source).digest('hex').slice(0, 16);
}

module.exports = { MIN_LENGTH, verifyAdminPassword, setAdminPassword, passwordVersion, getSessionSecret };
