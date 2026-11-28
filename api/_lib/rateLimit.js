const crypto = require('crypto');
const { getSql } = require('./db');

// Fixed-window counters kept in Postgres: serverless instances share no
// memory, so an in-process counter would reset on every cold start.
// The client address is stored only as a hash.

let ready = null;
function ensureTable() {
    if (!ready) {
        const sql = getSql();
        ready = sql`
            CREATE TABLE IF NOT EXISTS rate_limits (
                bucket TEXT PRIMARY KEY,
                window_start TIMESTAMPTZ NOT NULL,
                hits INTEGER NOT NULL
            )
        `.catch((err) => {
            ready = null;
            throw err;
        });
    }
    return ready;
}

function clientKey(req) {
    const forwarded = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim();
    const ip = forwarded || req.headers['x-real-ip'] || (req.socket && req.socket.remoteAddress) || 'unknown';
    return crypto.createHash('sha256').update(String(ip)).digest('hex').slice(0, 32);
}

// Counts one hit for `scope` from this client and returns
// { limited, retryAfter } once `max` hits fall inside `windowSec`.
async function hit(req, scope, max, windowSec) {
    await ensureTable();
    const sql = getSql();
    const bucket = `${scope}:${clientKey(req)}`;
    const rows = await sql`
        INSERT INTO rate_limits (bucket, window_start, hits)
        VALUES (${bucket}, now(), 1)
        ON CONFLICT (bucket) DO UPDATE SET
            hits = CASE WHEN rate_limits.window_start < now() - make_interval(secs => ${windowSec}::float8)
                        THEN 1 ELSE rate_limits.hits + 1 END,
            window_start = CASE WHEN rate_limits.window_start < now() - make_interval(secs => ${windowSec}::float8)
                        THEN now() ELSE rate_limits.window_start END
        RETURNING hits, EXTRACT(EPOCH FROM (window_start + make_interval(secs => ${windowSec}::float8) - now())) AS remaining
    `;
    const { hits, remaining } = rows[0];
    return { limited: hits > max, retryAfter: Math.max(1, Math.ceil(Number(remaining))) };
}

async function reset(req, scope) {
    await ensureTable();
    const sql = getSql();
    await sql`DELETE FROM rate_limits WHERE bucket = ${`${scope}:${clientKey(req)}`}`;
}

function tooMany(res, retryAfter, message) {
    res.setHeader('Retry-After', String(retryAfter));
    res.status(429).json({ error: message });
}

module.exports = { hit, reset, tooMany };
