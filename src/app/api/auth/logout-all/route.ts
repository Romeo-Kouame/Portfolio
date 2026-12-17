import { clearSessionCookie, requireAuth } from '@/server/auth';
import { jsonError } from '@/server/http';
import { note } from '@/server/journal';
import { endAllSessions } from '@/server/password';

/** Signs out every device, this one included. */
export async function POST(request: Request) {
  try {
    const denied = await requireAuth(request);
    if (denied) return denied;
    await endAllSessions();
    await note('logout-all');
    return Response.json({ ok: true }, { headers: { 'Set-Cookie': clearSessionCookie() } });
  } catch {
    return jsonError(500, 'Erreur serveur.');
  }
}
