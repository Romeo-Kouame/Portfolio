import 'server-only';
import { neon, type NeonQueryFunction } from '@neondatabase/serverless';

let client: NeonQueryFunction<false, false> | null = null;

export function connectionString(): string | undefined {
  return process.env.DATABASE_URL || process.env.POSTGRES_URL || process.env.POSTGRES_URL_NON_POOLING;
}

export function getSql(): NeonQueryFunction<false, false> {
  if (!client) {
    const url = connectionString();
    if (!url) {
      throw new Error('No database connection string found. Set DATABASE_URL (or connect Vercel Postgres/Neon to this project).');
    }
    client = neon(url);
  }
  return client;
}

// Created once per warm instance, not on every request.
let schemaReady: Promise<unknown> | null = null;
export function ensureSchema(): Promise<unknown> {
  if (!schemaReady) {
    const sql = getSql();
    schemaReady = (async () => {
      await sql`
        CREATE TABLE IF NOT EXISTS content_sections (
          section_key TEXT PRIMARY KEY,
          data JSONB NOT NULL,
          updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
        )
      `;
      // Every saved version of a section, so a mistake can be undone from /admin.
      await sql`
        CREATE TABLE IF NOT EXISTS content_history (
          id BIGSERIAL PRIMARY KEY,
          section_key TEXT NOT NULL,
          data JSONB NOT NULL,
          saved_at TIMESTAMPTZ NOT NULL DEFAULT now()
        )
      `;
      await sql`CREATE INDEX IF NOT EXISTS content_history_key ON content_history (section_key, saved_at DESC)`;
    })().catch((err: unknown) => {
      schemaReady = null;
      throw err;
    });
  }
  return schemaReady;
}

export async function getSection<T = unknown>(sectionKey: string): Promise<T | null> {
  await ensureSchema();
  const rows = await getSql()`SELECT data FROM content_sections WHERE section_key = ${sectionKey}`;
  return rows.length > 0 ? (rows[0].data as T) : null;
}

export async function getAllSections(): Promise<{ sections: Record<string, unknown>; updatedAt: string | null }> {
  await ensureSchema();
  const rows = await getSql()`SELECT section_key, data, updated_at FROM content_sections`;
  const sections: Record<string, unknown> = {};
  let latest: Date | null = null;
  for (const row of rows) {
    sections[row.section_key as string] = row.data;
    // The visit counter and the drafts share the table but are not published content.
    const key = row.section_key as string;
    if (key !== 'stats' && !key.startsWith('draft:') && row.updated_at) {
      const date = new Date(row.updated_at as string);
      if (!latest || date > latest) latest = date;
    }
  }
  return { sections, updatedAt: latest ? latest.toISOString() : null };
}

const HISTORY_KEPT = 30;

export async function setSection(sectionKey: string, data: unknown, { keepHistory = true } = {}): Promise<void> {
  await ensureSchema();
  const json = JSON.stringify(data);
  const sql = getSql();
  if (keepHistory) {
    // The version being replaced goes to the history first; only the latest ones are kept.
    await sql`
      INSERT INTO content_history (section_key, data)
      SELECT section_key, data FROM content_sections WHERE section_key = ${sectionKey}
    `;
    await sql`
      DELETE FROM content_history
      WHERE section_key = ${sectionKey}
        AND id NOT IN (SELECT id FROM content_history WHERE section_key = ${sectionKey} ORDER BY saved_at DESC, id DESC LIMIT ${HISTORY_KEPT})
    `;
  }
  await sql`
    INSERT INTO content_sections (section_key, data, updated_at)
    VALUES (${sectionKey}, ${json}::jsonb, now())
    ON CONFLICT (section_key)
    DO UPDATE SET data = ${json}::jsonb, updated_at = now()
  `;
}

// Atomic increment, so concurrent visits never lose a count to a race between
// two read-then-write requests.
export async function incrementVisitCount(): Promise<void> {
  await ensureSchema();
  await getSql()`
    INSERT INTO content_sections (section_key, data, updated_at)
    VALUES ('stats', jsonb_build_object('visitCount', 1), now())
    ON CONFLICT (section_key)
    DO UPDATE SET
      data = jsonb_set(
        content_sections.data,
        '{visitCount}',
        to_jsonb(COALESCE((content_sections.data->>'visitCount')::int, 0) + 1)
      ),
      updated_at = content_sections.updated_at
  `;
}

export async function deleteSection(sectionKey: string): Promise<void> {
  await ensureSchema();
  await getSql()`DELETE FROM content_sections WHERE section_key = ${sectionKey}`;
}

export interface HistoryEntry {
  id: number;
  savedAt: string;
}

/** Earlier versions of a section, newest first. */
export async function getHistory(sectionKey: string): Promise<HistoryEntry[]> {
  await ensureSchema();
  const rows = await getSql()`
    SELECT id, saved_at FROM content_history WHERE section_key = ${sectionKey} ORDER BY saved_at DESC, id DESC
  `;
  return rows.map((row) => ({ id: Number(row.id), savedAt: new Date(row.saved_at as string).toISOString() }));
}

export async function getHistoryEntry(sectionKey: string, id: number): Promise<unknown | null> {
  await ensureSchema();
  const rows = await getSql()`SELECT data FROM content_history WHERE section_key = ${sectionKey} AND id = ${id}`;
  return rows.length > 0 ? rows[0].data : null;
}
