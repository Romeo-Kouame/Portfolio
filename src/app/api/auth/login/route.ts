import { createSessionCookie } from '@/server/auth';
import { jsonError, readJson } from '@/server/http';
import { verifyAdminPassword } from '@/server/password';
import { hit, reset, tooMany } from '@/server/rateLimit';
import { totpSecret, verifyTotp } from '@/server/totp';

// 5 attempts per address per 15 minutes; a successful login clears the count.
const MAX_ATTEMPTS = 5;
const WINDOW_SEC = 15 * 60;

export async function POST(request: Request) {
  try {
    const attempt = await hit(request, 'login', MAX_ATTEMPTS, WINDOW_SEC);
    if (attempt.limited) return tooMany(attempt.retryAfter, 'Trop de tentatives. Réessayez dans quelques minutes.');

    const body = await readJson<{ password: string; code: string }>(request);
    const secret = totpSecret();
    // Same answer whichever of the two is wrong, so neither can be guessed alone.
    const passwordOk = await verifyAdminPassword(body?.password);
    const codeOk = !secret || verifyTotp(secret, body?.code);
    if (!passwordOk || !codeOk) return jsonError(401, secret ? 'Mot de passe ou code incorrect.' : 'Mot de passe incorrect.');

    await reset(request, 'login');
    return Response.json({ ok: true }, { headers: { 'Set-Cookie': await createSessionCookie() } });
  } catch {
    return jsonError(500, 'Erreur serveur.');
  }
}
