import { createSessionCookie, requireAuth } from '@/server/auth';
import { jsonError, readJson } from '@/server/http';
import { note } from '@/server/journal';
import { MIN_LENGTH, setAdminPassword, verifyAdminPassword } from '@/server/password';

// Changes the admin password. Requires an open session AND the current
// password, so a forgotten open tab is not enough to take over the account.
export async function POST(request: Request) {
  try {
    const denied = await requireAuth(request);
    if (denied) return denied;

    const body = await readJson<{ currentPassword: string; newPassword: string }>(request);
    if (!(await verifyAdminPassword(body?.currentPassword))) return jsonError(401, 'Mot de passe actuel incorrect.');

    const newPassword = body?.newPassword;
    if (typeof newPassword !== 'string' || newPassword.length < MIN_LENGTH) {
      return jsonError(400, `Le nouveau mot de passe doit faire au moins ${MIN_LENGTH} caractères.`);
    }

    await setAdminPassword(newPassword);
    await note('password');
    // Old sessions are now invalid; give this one a fresh cookie.
    return Response.json({ ok: true }, { headers: { 'Set-Cookie': await createSessionCookie() } });
  } catch {
    return jsonError(500, 'Erreur serveur.');
  }
}
