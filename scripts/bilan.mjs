// Chiffres de la base pour le bilan de la semaine (.github/workflows/bilan.yml) :
// visites et téléchargements du CV depuis le début, messages de la semaine et non lus.
// Lecture seule. Écrit un JSON sur la sortie standard.
import { neon } from '@neondatabase/serverless';

const sql = neon(process.env.DATABASE_URL);
const out = { visits: 0, cv: 0, sources: {}, messagesWeek: 0, unread: 0, lastSave: null };

const [stats] = await sql`SELECT data FROM content_sections WHERE section_key = 'stats'`;
out.visits = Number(stats?.data?.visitCount ?? 0);
out.cv = Number(stats?.data?.cvCount ?? 0);
// Visits by origin (src/lib/sources.ts), counted since the counter started.
for (const [key, value] of Object.entries(stats?.data ?? {})) {
  if (key.startsWith('from_')) out.sources[key.slice(5)] = Number(value);
}

const [saved] = await sql`SELECT max(updated_at)::text AS at FROM content_sections WHERE section_key <> 'stats' AND section_key NOT LIKE 'draft:%'`;
out.lastSave = saved?.at ?? null;

try {
  const [messages] = await sql`
    SELECT count(*) FILTER (WHERE created_at > now() - interval '7 days')::int AS week,
           count(*) FILTER (WHERE read_at IS NULL)::int AS unread
    FROM contact_messages`;
  out.messagesWeek = messages.week;
  out.unread = messages.unread;
} catch {
  // No message has ever been sent: the table does not exist yet.
}

process.stdout.write(JSON.stringify(out));
