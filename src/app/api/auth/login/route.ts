import { after } from 'next/server';
import { createSessionCookie } from '@/server/auth';
import { buildLoginNotice } from '@/server/email';
import { jsonError, readJson } from '@/server/http';
import { note } from '@/server/journal';
import { mailerConfigured, ownerAddress, placeInInbox, sendMail } from '@/server/mailer';
import { pushLogin } from '@/server/notify';
import { verifyAdminPassword } from '@/server/password';
import { hit, hitAll, reset, tooMany } from '@/server/rateLimit';
import { totpSecret, verifyTotp } from '@/server/totp';
import { SITE_HOST } from '@/lib/site';

// 5 attempts per address per 15 minutes; a successful login clears the count.
const MAX_ATTEMPTS = 5;
const WINDOW_SEC = 15 * 60;
// All addresses together, for an attack spread over many of them.
const MAX_ATTEMPTS_ALL = 60;

// The owner hears about every sign-in: a buzz on the phone, and an e-mail, each when set up.
async function announce(device: string, adminUrl: string) {
  await note('login', device);
  await pushLogin(adminUrl).catch(() => undefined);
  if (!mailerConfigured()) return;
  const mail = { to: ownerAddress(), ...buildLoginNotice(device) };
  try {
    // Gmail shows « moi » for anything from the owner's own address, whatever the name:
    // the notice carries the site's address instead (a label, nobody reads mail there).
    const from = { name: 'Portfolio Roméo', address: `portfolio@${SITE_HOST}` };
    const placed = await placeInInbox({ ...mail, from }).catch(() => false);
    if (!placed) await sendMail(mail);
  } catch {
    // The journal keeps the trace.
  }
}

export async function POST(request: Request) {
  try {
    const attempt = await hit(request, 'login', MAX_ATTEMPTS, WINDOW_SEC);
    const everyone = attempt.limited ? attempt : await hitAll('login', MAX_ATTEMPTS_ALL, WINDOW_SEC);
    if (everyone.limited) return tooMany(everyone.retryAfter, 'Trop de tentatives. Réessayez dans quelques minutes.');

    const body = await readJson<{ password: string; code: string }>(request);
    const secret = totpSecret();
    // Same answer whichever of the two is wrong, so neither can be guessed alone.
    const passwordOk = await verifyAdminPassword(body?.password);
    const codeOk = !secret || verifyTotp(secret, body?.code);
    const device = (request.headers.get('user-agent') || '').slice(0, 160);
    if (!passwordOk || !codeOk) {
      after(() => note('login-failed', device));
      return jsonError(401, secret ? 'Mot de passe ou code incorrect.' : 'Mot de passe incorrect.');
    }

    await reset(request, 'login');
    after(() => announce(device, new URL('/admin', request.url).toString()));
    return Response.json({ ok: true }, { headers: { 'Set-Cookie': await createSessionCookie() } });
  } catch {
    return jsonError(500, 'Erreur serveur.');
  }
}
