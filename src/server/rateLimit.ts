import 'server-only';
import crypto from 'node:crypto';
import { getSql } from './db';
import { jsonError } from './http';
import { getSessionSecret } from './password';

// Fixed-window counters kept in Postgres: serverless instances share no
// memory, so an in-process counter would reset on every cold start.
// The client address is stored only as a keyed hash: without the key, trying
// every possible address can't tell which one it was.

let ready: Promise<unknown> | null = null;
function ensureTable(): Promise<unknown> {
  if (!ready) {
    ready = getSql()`
      CREATE TABLE IF NOT EXISTS rate_limits (
        bucket TEXT PRIMARY KEY,
        window_start TIMESTAMPTZ NOT NULL,
        hits INTEGER NOT NULL
      )
    `.catch((err: unknown) => {
      ready = null;
      throw err;
    });
  }
  return ready;
}

async function clientKey(request: Request): Promise<string> {
  const forwarded = (request.headers.get('x-forwarded-for') || '').split(',')[0].trim();
  const ip = forwarded || request.headers.get('x-real-ip') || 'unknown';
  return crypto
    .createHmac('sha256', await getSessionSecret())
    .update(ip)
    .digest('hex')
    .slice(0, 32);
}

// No window is longer than a day, so older counters are only dead weight.
async function sweep(): Promise<void> {
  try {
    await getSql()`DELETE FROM rate_limits WHERE window_start < now() - interval '2 days'`;
  } catch {
    // Housekeeping must never refuse a visitor.
  }
}

/** Counts one hit for `scope` from this client; limited once `max` hits fall inside `windowSec`. */
export async function hit(request: Request, scope: string, max: number, windowSec: number) {
  return count(`${scope}:${await clientKey(request)}`, max, windowSec);
}

/** Same, whoever is asking: a guess spread over many addresses still runs out. */
export async function hitAll(scope: string, max: number, windowSec: number) {
  return count(`${scope}:*`, max, windowSec);
}

async function count(bucket: string, max: number, windowSec: number) {
  await ensureTable();
  if (Math.random() < 0.02) await sweep();
  const rows = await getSql()`
    INSERT INTO rate_limits (bucket, window_start, hits)
    VALUES (${bucket}, now(), 1)
    ON CONFLICT (bucket) DO UPDATE SET
      hits = CASE WHEN rate_limits.window_start < now() - make_interval(secs => ${windowSec}::float8)
                  THEN 1 ELSE rate_limits.hits + 1 END,
      window_start = CASE WHEN rate_limits.window_start < now() - make_interval(secs => ${windowSec}::float8)
                  THEN now() ELSE rate_limits.window_start END
    RETURNING hits, EXTRACT(EPOCH FROM (window_start + make_interval(secs => ${windowSec}::float8) - now())) AS remaining
  `;
  const { hits, remaining } = rows[0] as { hits: number; remaining: string | number };
  return { limited: hits > max, retryAfter: Math.max(1, Math.ceil(Number(remaining))) };
}

export async function reset(request: Request, scope: string): Promise<void> {
  await ensureTable();
  const own = `${scope}:${await clientKey(request)}`;
  await getSql()`DELETE FROM rate_limits WHERE bucket = ${own} OR bucket = ${`${scope}:*`}`;
}

export function tooMany(retryAfter: number, message: string): Response {
  return jsonError(429, message, { 'Retry-After': String(retryAfter) });
}
