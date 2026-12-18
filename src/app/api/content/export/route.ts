import { requireAuth } from '@/server/auth';
import { exportContent } from '@/server/db';
import { jsonError } from '@/server/http';
import { note } from '@/server/journal';

export const dynamic = 'force-dynamic';

/** The whole content as a file, in the format `npm run restore` reads. */
export async function GET(request: Request) {
  const denied = await requireAuth(request);
  if (denied) return denied;
  try {
    const dump = await exportContent();
    await note('export');
    return new Response(JSON.stringify(dump, null, 2), {
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Content-Disposition': `attachment; filename="portfolio-${dump.takenAt.slice(0, 10)}.json"`,
        'Cache-Control': 'no-store',
      },
    });
  } catch {
    return jsonError(500, 'Sauvegarde impossible.');
  }
}
