import { revalidateTag } from 'next/cache';
import { requireAuth } from '@/server/auth';
import { getHistory, getHistoryEntry, setSection } from '@/server/db';
import { jsonError, readJson } from '@/server/http';
import { CONTENT_TAG, isValidSection } from '@/server/sections';

export const dynamic = 'force-dynamic';

/** Earlier saved versions of a section. */
export async function GET(request: Request, ctx: RouteContext<'/api/content/[section]/history'>) {
  const { section } = await ctx.params;
  if (!isValidSection(section)) return jsonError(404, `Section inconnue : ${section}`);
  const denied = await requireAuth(request);
  if (denied) return denied;
  try {
    return Response.json({ history: await getHistory(section) }, { headers: { 'Cache-Control': 'no-store' } });
  } catch {
    return jsonError(500, 'Erreur serveur.');
  }
}

/** Puts an earlier version back online; the current one goes to the history in turn. */
export async function POST(request: Request, ctx: RouteContext<'/api/content/[section]/history'>) {
  const { section } = await ctx.params;
  if (!isValidSection(section)) return jsonError(404, `Section inconnue : ${section}`);
  const denied = await requireAuth(request);
  if (denied) return denied;

  const body = await readJson<{ id: number }>(request);
  const id = Number(body?.id);
  if (!Number.isInteger(id)) return jsonError(400, 'Version inconnue.');
  try {
    const data = await getHistoryEntry(section, id);
    if (data === null) return jsonError(404, 'Version introuvable.');
    await setSection(section, data);
    revalidateTag(CONTENT_TAG, 'max');
    return Response.json({ ok: true, data });
  } catch {
    return jsonError(500, 'Erreur serveur.');
  }
}
