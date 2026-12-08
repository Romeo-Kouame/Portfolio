import { requireAuth } from '@/server/auth';
import { getSection, incrementVisitCount } from '@/server/db';
import { jsonError } from '@/server/http';
import { hit } from '@/server/rateLimit';

// One counted visit per address per 12 hours, whatever the client sends.
const VISIT_WINDOW_SEC = 12 * 60 * 60;

export async function POST(request: Request) {
  try {
    const visit = await hit(request, 'visit', 1, VISIT_WINDOW_SEC);
    if (!visit.limited) await incrementVisitCount();
    return new Response(null, { status: 204 });
  } catch {
    return jsonError(500, 'Erreur serveur.');
  }
}

export async function GET(request: Request) {
  const denied = await requireAuth(request);
  if (denied) return denied;
  try {
    const data = await getSection<{ visitCount?: number }>('stats');
    return Response.json({ visitCount: data?.visitCount ?? 0 }, { headers: { 'Cache-Control': 'no-store' } });
  } catch {
    return jsonError(500, 'Erreur serveur.');
  }
}
