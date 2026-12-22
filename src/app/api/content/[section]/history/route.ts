import { revalidateTag } from 'next/cache';
import { requireAuth } from '@/server/auth';
import { getHistory, getHistoryEntry, setSection } from '@/server/db';
import { jsonError, readJson } from '@/server/http';
import { note } from '@/server/journal';
import { CONTENT_TAG, isValidSection } from '@/server/sections';

export const dynamic = 'force-dynamic';

/** Earlier saved versions of a section, or the content of one of them with ?id=. */
export async function GET(request: Request, ctx: RouteContext<'/api/content/[section]/history'>) {
  const { section } = await ctx.params;
  if (!isValidSection(section)) return jsonError(404, `Section inconnue : ${section}`);
  const denied = await requireAuth(request);
  if (denied) return denied;
  const wanted = Number(new URL(request.url).searchParams.get('id'));
  try {
    if (wanted) {
      const data = await getHistoryEntry(section, wanted);
      return data === null ? jsonError(404, 'Version introuvable.') : Response.json({ data }, { headers: { 'Cache-Control': 'no-store' } });
    }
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
    const version = await setSection(section, data);
    // Expired at once: the next visit, the owner's own check included, gets the new version.
    revalidateTag(CONTENT_TAG, { expire: 0 });
    await note('restore', section);
    return Response.json({ ok: true, data, version });
  } catch {
    return jsonError(500, 'Erreur serveur.');
  }
}
