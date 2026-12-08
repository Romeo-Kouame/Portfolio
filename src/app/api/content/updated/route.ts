import { getAllSections } from '@/server/db';
import { jsonError } from '@/server/http';

export const dynamic = 'force-dynamic';

// Date the public content was last saved from the admin.
export async function GET() {
  try {
    const { updatedAt } = await getAllSections();
    return Response.json({ updatedAt }, { headers: { 'Cache-Control': 'public, max-age=300' } });
  } catch {
    return jsonError(500, 'Erreur serveur.');
  }
}
