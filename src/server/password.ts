import 'server-only';
import crypto from 'node:crypto';
import { getSql } from './db';

// The admin password can be changed from /admin. Its scrypt hash lives in a
// dedicated table that the public content API never reads. As long as no
// password has been saved there, the ADMIN_PASSWORD env var is used instead.
const SETTING_KEY = 'admin_password_hash';
const SESSION_SECRET_KEY = 'session_secret';
const SESSION_EPOCH_KEY = 'session_epoch';
const SCRYPT_KEYLEN = 64;
export const MIN_LENGTH = 8;

let settingsReady: Promise<unknown> | null = null;
function ensureSettingsTable(): Promise<unknown> {
  if (!settingsReady) {
    settingsReady = getSql()`
      CREATE TABLE IF NOT EXISTS admin_settings (
        setting_key TEXT PRIMARY KEY,
        value TEXT NOT NULL,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
      )
    `.catch((err: unknown) => {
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
let sessionSecret: string | null = null;
export async function getSessionSecret(): Promise<string> {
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
  sessionSecret = rows[0].value as string;
  return sessionSecret;
}

function scrypt(password: string, salt: Buffer): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    crypto.scrypt(password, salt, SCRYPT_KEYLEN, (err, key) => (err ? reject(err) : resolve(key)));
  });
}

function timingSafeEqualStrings(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) {
    crypto.timingSafeEqual(bufA, bufA);
    return false;
  }
  return crypto.timingSafeEqual(bufA, bufB);
}

async function getStoredHash(): Promise<string | null> {
  await ensureSettingsTable();
  const rows = await getSql()`SELECT value FROM admin_settings WHERE setting_key = ${SETTING_KEY}`;
  return rows.length > 0 ? (rows[0].value as string) : null;
}

async function hashPassword(password: string): Promise<string> {
  const salt = crypto.randomBytes(16);
  const key = await scrypt(password, salt);
  return `scrypt$${salt.toString('hex')}$${key.toString('hex')}`;
}

async function verifyAgainstHash(password: string, stored: string): Promise<boolean> {
  const [scheme, saltHex, keyHex] = stored.split('$');
  if (scheme !== 'scrypt' || !saltHex || !keyHex) return false;
  const key = await scrypt(password, Buffer.from(saltHex, 'hex'));
  const expected = Buffer.from(keyHex, 'hex');
  return key.length === expected.length && crypto.timingSafeEqual(key, expected);
}

export async function verifyAdminPassword(password: unknown): Promise<boolean> {
  if (typeof password !== 'string' || !password) return false;
  const stored = await getStoredHash();
  if (stored) return verifyAgainstHash(password, stored);
  const envPassword = process.env.ADMIN_PASSWORD;
  if (!envPassword) return false;
  return timingSafeEqualStrings(password, envPassword);
}

export async function setAdminPassword(newPassword: string): Promise<void> {
  const hash = await hashPassword(newPassword);
  await ensureSettingsTable();
  await getSql()`
    INSERT INTO admin_settings (setting_key, value, updated_at)
    VALUES (${SETTING_KEY}, ${hash}, now())
    ON CONFLICT (setting_key)
    DO UPDATE SET value = ${hash}, updated_at = now()
  `;
}

/** Signs out every open session, on every device. */
export async function endAllSessions(): Promise<void> {
  await ensureSettingsTable();
  const epoch = crypto.randomBytes(12).toString('hex');
  await getSql()`
    INSERT INTO admin_settings (setting_key, value, updated_at)
    VALUES (${SESSION_EPOCH_KEY}, ${epoch}, now())
    ON CONFLICT (setting_key)
    DO UPDATE SET value = ${epoch}, updated_at = now()
  `;
}

// Short fingerprint put in the session token. It changes with the password and
// with "sign out everywhere", which closes every session opened before.
export async function passwordVersion(): Promise<string> {
  await ensureSettingsTable();
  const rows = await getSql()`SELECT setting_key, value FROM admin_settings WHERE setting_key IN (${SETTING_KEY}, ${SESSION_EPOCH_KEY})`;
  const value = (key: string) => rows.find((row) => row.setting_key === key)?.value as string | undefined;
  const source = value(SETTING_KEY) || `env:${process.env.ADMIN_PASSWORD || ''}`;
  const epoch = value(SESSION_EPOCH_KEY);
  return crypto
    .createHash('sha256')
    .update(epoch ? `${source}|${epoch}` : source)
    .digest('hex')
    .slice(0, 16);
}
