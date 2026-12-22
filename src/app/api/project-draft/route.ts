import { requireAuth } from '@/server/auth';
import { jsonError, readJson } from '@/server/http';
import { DraftError, draftProject } from '@/server/projectDraft';
import { hitAll, tooMany } from '@/server/rateLimit';

// Reading the repositories takes a few seconds; Gemini, up to a minute or two.
export const maxDuration = 120;

const text = (value: unknown, max: number) => (typeof value === 'string' ? value.trim().slice(0, max) : '');

/** Drafts a project sheet from GitHub links and the site's address. Nothing is saved. */
export async function POST(request: Request) {
  const denied = await requireAuth(request);
  if (denied) return denied;
  const body = await readJson<{ repos: unknown; site: unknown; context: unknown }>(request);
  const repos = (Array.isArray(body?.repos) ? body.repos : [])
    .map((repo) => text(repo, 300))
    .filter(Boolean)
    .slice(0, 4);
  let site = text(body?.site, 2000);
  if (site && !/^https?:\/\//i.test(site)) site = `https://${site}`;
  if (site) {
    try {
      site = new URL(site).href;
    } catch {
      return jsonError(400, 'Le lien du site n’est pas une adresse web.');
    }
  }
  if (repos.length === 0 && !site) return jsonError(400, 'Donne au moins un lien GitHub ou le lien du site.');

  // The free offer of Gemini is shared by every call of the day.
  const limit = await hitAll('project-draft', 30, 60 * 60 * 24);
  if (limit.limited) return tooMany(limit.retryAfter, 'Trente fiches préparées aujourd’hui : réessaie demain.');

  try {
    return Response.json(await draftProject({ repos, site, context: text(body?.context, 2000) }, { deadline: Date.now() + 105_000 }));
  } catch (error) {
    if (error instanceof DraftError) return jsonError(error.status, error.message);
    console.error('project-draft failed', error instanceof Error ? error.message : error);
    return jsonError(500, 'La préparation a échoué. Réessaie dans un moment.');
  }
}
