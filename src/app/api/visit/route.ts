import { isSource, SOURCES } from '@/lib/sources';
import { requireAuth } from '@/server/auth';
import { getSection, incrementStat } from '@/server/db';
import { jsonError } from '@/server/http';
import { hit } from '@/server/rateLimit';

// One counted visit per address per 12 hours, whatever the client sends.
const VISIT_WINDOW_SEC = 12 * 60 * 60;

/** A visit, or with ?kind=cv a download of the CV. */
export async function POST(request: Request) {
  const params = new URL(request.url).searchParams;
  const cv = params.get('kind') === 'cv';
  const from = params.get('from') || '';
  try {
    const seen = await hit(request, cv ? 'cv' : 'visit', 1, VISIT_WINDOW_SEC);
    if (!seen.limited) {
      await incrementStat(cv ? 'cvCount' : 'visitCount');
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
    return Response.json({ visitCount: data?.visitCount ?? 0, cvCount: data?.cvCount ?? 0, sources }, { headers: { 'Cache-Control': 'no-store' } });
  } catch {
    return jsonError(500, 'Erreur serveur.');
  }
}
