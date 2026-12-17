import { requireAuth } from '@/server/auth';
import { jsonError } from '@/server/http';
import { readJournal } from '@/server/journal';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const denied = await requireAuth(request);
  if (denied) return denied;
  try {
    return Response.json({ journal: await readJournal() }, { headers: { 'Cache-Control': 'no-store' } });
  } catch {
    return jsonError(500, 'Journal indisponible.');
  }
}
