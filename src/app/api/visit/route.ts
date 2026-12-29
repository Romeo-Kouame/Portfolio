import { getContent } from '@/lib/content';
import { isSource, SOURCES } from '@/lib/sources';
import { requireAuth } from '@/server/auth';
import { getSection, incrementStat } from '@/server/db';
import { jsonError } from '@/server/http';
import { hit } from '@/server/rateLimit';

// One counted visit per address per 12 hours, whatever the client sends.
const VISIT_WINDOW_SEC = 12 * 60 * 60;

/** Only a project of the site is counted: the address can't write anything else in the counters. */
async function openedProject(slug: string): Promise<boolean> {
  return slug.length > 0 && slug.length <= 120 && (await getContent()).projects.some((project) => project.slug === slug);
}

/** A visit, with ?kind=cv a download of the CV, or with ?kind=projet&slug=… a project opened. */
export async function POST(request: Request) {
  const params = new URL(request.url).searchParams;
  const cv = params.get('kind') === 'cv';
  const from = params.get('from') || '';
  try {
    if (params.get('kind') === 'projet') {
      const slug = params.get('slug') || '';
      if (!(await openedProject(slug))) return jsonError(400, 'Projet inconnu.');
      const opened = await hit(request, `projet:${slug}`, 1, VISIT_WINDOW_SEC);
      if (!opened.limited) await incrementStat(`project_${slug}`);
      return new Response(null, { status: 204 });
    }
    const seen = await hit(request, cv ? 'cv' : 'visit', 1, VISIT_WINDOW_SEC);
    if (!seen.limited) {
      await incrementStat(cv ? 'cvCount' : 'visitCount');
      // The same count for today, so the dashboard can draw the days and months.
      await incrementStat(`${cv ? 'cvday' : 'day'}_${new Date().toISOString().slice(0, 10)}`);
      // Where the visit came from, in broad kinds only (lib/sources).
      if (!cv && isSource(from)) await incrementStat(`from_${from}`);
    }
    return new Response(null, { status: 204 });
  } catch {
    return jsonError(500, 'Erreur serveur.');
  }
}

export async function GET(request: Request) {
  const denied = await requireAuth(request);
  if (denied) return denied;
  try {
    const data = await getSection<Record<string, number | undefined>>('stats');
    const sources = Object.fromEntries(SOURCES.map((source) => [source, data?.[`from_${source}`] ?? 0]).filter(([, count]) => Number(count) > 0));
    const countsOf = (prefix: string) =>
      Object.fromEntries(
        Object.entries(data || {})
          .filter(([key, count]) => key.startsWith(prefix) && Number(count) > 0)
          .map(([key, count]) => [key.slice(prefix.length), Number(count)]),
      );
    return Response.json(
      {
        visitCount: data?.visitCount ?? 0,
        cvCount: data?.cvCount ?? 0,
        sources,
        days: countsOf('day_'),
        cvDays: countsOf('cvday_'),
        projects: countsOf('project_'),
      },
      { headers: { 'Cache-Control': 'no-store' } },
    );
  } catch {
    return jsonError(500, 'Erreur serveur.');
  }
}
