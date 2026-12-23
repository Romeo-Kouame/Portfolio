import { requireAuth } from '@/server/auth';
import { jsonError, readJson } from '@/server/http';
import { deleteMessage, listMessages, setRead, setReplied } from '@/server/messages';

export const dynamic = 'force-dynamic';

/** Messages received through the contact form, newest first. */
export async function GET(request: Request) {
  const denied = await requireAuth(request);
  if (denied) return denied;
  try {
    return Response.json({ messages: await listMessages() }, { headers: { 'Cache-Control': 'no-store' } });
  } catch {
    return jsonError(500, 'Messages indisponibles.');
  }
}

export async function PATCH(request: Request) {
  const denied = await requireAuth(request);
  if (denied) return denied;
  const body = await readJson<{ id: number; read: boolean; replied: boolean }>(request);
  if (!Number.isInteger(body?.id)) return jsonError(400, 'Message inconnu.');
  try {
    if (typeof body?.replied === 'boolean') await setReplied(Number(body.id), body.replied);
    else await setRead(Number(body?.id), Boolean(body?.read));
    return Response.json({ ok: true });
  } catch {
    return jsonError(500, 'Erreur serveur.');
  }
}

export async function DELETE(request: Request) {
  const denied = await requireAuth(request);
  if (denied) return denied;
  const id = Number(new URL(request.url).searchParams.get('id'));
  if (!Number.isInteger(id) || id <= 0) return jsonError(400, 'Message inconnu.');
  try {
    await deleteMessage(id);
    return Response.json({ ok: true });
  } catch {
    return jsonError(500, 'Erreur serveur.');
  }
}
