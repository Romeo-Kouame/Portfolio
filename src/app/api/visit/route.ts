import { requireAuth } from '@/server/auth';
import { getSection, incrementStat } from '@/server/db';
import { jsonError } from '@/server/http';
import { hit } from '@/server/rateLimit';

// One counted visit per address per 12 hours, whatever the client sends.
const VISIT_WINDOW_SEC = 12 * 60 * 60;

/** A visit, or with ?kind=cv a download of the CV. */
export async function POST(request: Request) {
  const cv = new URL(request.url).searchParams.get('kind') === 'cv';
  try {
    const seen = await hit(request, cv ? 'cv' : 'visit', 1, VISIT_WINDOW_SEC);
    if (!seen.limited) await incrementStat(cv ? 'cvCount' : 'visitCount');
    return new Response(null, { status: 204 });
  } catch {
    return jsonError(500, 'Erreur serveur.');
  }
}

export async function GET(request: Request) {
  const denied = await requireAuth(request);
  if (denied) return denied;
  try {
    const data = await getSection<{ visitCount?: number; cvCount?: number }>('stats');
    return Response.json({ visitCount: data?.visitCount ?? 0, cvCount: data?.cvCount ?? 0 }, { headers: { 'Cache-Control': 'no-store' } });
  } catch {
    return jsonError(500, 'Erreur serveur.');
  }
}
