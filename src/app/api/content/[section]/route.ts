import { revalidateTag } from 'next/cache';
import { requireAuth } from '@/server/auth';
import { deleteSection, getSection, setSection } from '@/server/db';
import { jsonError, readJson } from '@/server/http';
import { validateSection } from '@/server/schemas';
import { CONTENT_TAG, isValidSection } from '@/server/sections';

export const dynamic = 'force-dynamic';

export async function GET(_request: Request, ctx: RouteContext<'/api/content/[section]'>) {
  const { section } = await ctx.params;
  if (!isValidSection(section)) return jsonError(404, `Section inconnue : ${section}`);
  try {
    return Response.json({ data: await getSection(section) }, { headers: { 'Cache-Control': 'no-store' } });
  } catch {
    return jsonError(500, 'Erreur serveur.');
  }
}

/**
 * Saves a section. With ?draft=1 it is kept aside for the preview only;
 * otherwise it is published, the previous version goes to the history and
 * the public pages are rebuilt on their next visit.
 */
export async function PUT(request: Request, ctx: RouteContext<'/api/content/[section]'>) {
  const { section } = await ctx.params;
  if (!isValidSection(section)) return jsonError(404, `Section inconnue : ${section}`);

  const denied = await requireAuth(request);
  if (denied) return denied;

  const body = await readJson<{ data: unknown }>(request);
  if (body?.data === undefined) return jsonError(400, 'Champ "data" manquant.');
  const checked = validateSection(section, body.data);
  if (!checked.ok) return jsonError(400, checked.error);

  const draft = new URL(request.url).searchParams.get('draft') === '1';
  try {
    if (draft) {
      await setSection(`draft:${section}`, checked.data, { keepHistory: false });
      return Response.json({ ok: true, draft: true });
    }
    await setSection(section, checked.data);
    await deleteSection(`draft:${section}`);
    revalidateTag(CONTENT_TAG, 'max');
    return Response.json({ ok: true });
  } catch {
    return jsonError(500, 'Erreur serveur.');
  }
}
