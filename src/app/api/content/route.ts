import { getAllSections } from '@/server/db';
import { jsonError } from '@/server/http';
import { SECTIONS } from '@/server/sections';

export const dynamic = 'force-dynamic';

// Every section at once, for the admin. Sections never saved come back as
// null: the admin then shows the defaults.
export async function GET() {
  try {
    const { sections, versions } = await getAllSections();
    const data: Record<string, unknown> = {};
    for (const key of Object.keys(SECTIONS)) data[key] = key in sections ? sections[key] : null;
    const known = Object.fromEntries(Object.keys(SECTIONS).map((key) => [key, versions[key] ?? '']));
    return Response.json({ data, versions: known }, { headers: { 'Cache-Control': 'no-store' } });
  } catch {
    return jsonError(500, 'Erreur serveur.');
  }
}
