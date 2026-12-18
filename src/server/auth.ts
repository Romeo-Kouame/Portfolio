import 'server-only';
import jwt from 'jsonwebtoken';
import { passwordVersion, getSessionSecret } from './password';
import { jsonError } from './http';

// With the __Host- prefix the browser only keeps the cookie if it is Secure, set
// by this exact host, for the whole site: no subdomain can set or shadow it.
// Plain-http `next dev` cannot meet that, so it keeps the bare name.
const COOKIE_NAME = process.env.NODE_ENV === 'production' ? '__Host-admin_session' : 'admin_session';
const SESSION_MAX_AGE = 60 * 60 * 8; // 8 hours

function serializeCookie(name: string, value: string, maxAge: number): string {
  // Secure is dropped on plain-http localhost only, so the admin works in `next dev`.
  const secure = process.env.NODE_ENV === 'production' ? '; Secure' : '';
  return `${name}=${encodeURIComponent(value)}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${maxAge}${secure}`;
}

function readCookie(request: Request, name: string): string | null {
  const header = request.headers.get('cookie');
  if (!header) return null;
  for (const pair of header.split(';')) {
    const idx = pair.indexOf('=');
    if (idx === -1) continue;
    if (pair.slice(0, idx).trim() === name) {
      try {
        return decodeURIComponent(pair.slice(idx + 1).trim());
      } catch {
        return null;
      }
    }
  }
  return null;
}

export async function createSessionCookie(): Promise<string> {
  const pv = await passwordVersion();
  const token = jwt.sign({ role: 'admin', pv }, await getSessionSecret(), { algorithm: 'HS256', expiresIn: SESSION_MAX_AGE });
  return serializeCookie(COOKIE_NAME, token, SESSION_MAX_AGE);
}

export function clearSessionCookie(): string {
  return serializeCookie(COOKIE_NAME, '', 0);
}

export async function isAuthenticated(request: Request): Promise<boolean> {
  const token = readCookie(request, COOKIE_NAME);
  if (!token) return false;
  try {
    const payload = jwt.verify(token, await getSessionSecret(), { algorithms: ['HS256'] });
    // A token issued before the last password change is no longer valid.
    return typeof payload === 'object' && payload.pv === (await passwordVersion());
  } catch {
    return false;
  }
}

/** Returns a 401 response when the request carries no valid session, else null. */
export async function requireAuth(request: Request): Promise<Response | null> {
  return (await isAuthenticated(request)) ? null : jsonError(401, 'Non authentifié.');
}
