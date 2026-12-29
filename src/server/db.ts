import 'server-only';
import { neon, type NeonQueryFunction } from '@neondatabase/serverless';
import type { Source } from '@/lib/sources';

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

export interface AllSections {
  sections: Record<string, unknown>;
  /** Version of each section, to notice a save made from another tab. */
  versions: Record<string, string>;
  updatedAt: string | null;
}

export async function getAllSections(): Promise<AllSections> {
  await ensureSchema();
  const rows = await getSql()`SELECT section_key, data, updated_at, updated_at::text AS version FROM content_sections`;
  const sections: Record<string, unknown> = {};
  const versions: Record<string, string> = {};
  let latest: Date | null = null;
  for (const row of rows) {
    sections[row.section_key as string] = row.data;
    versions[row.section_key as string] = row.version as string;
    // The visit counter and the drafts share the table but are not published content.
    const key = row.section_key as string;
    if (key !== 'stats' && !key.startsWith('draft:') && row.updated_at) {
      const date = new Date(row.updated_at as string);
      if (!latest || date > latest) latest = date;
    }
  }
  return { sections, versions, updatedAt: latest ? latest.toISOString() : null };
}

const HISTORY_KEPT = 30;

/** The section was saved from somewhere else since this editor loaded it. */
export class ConflictError extends Error {}

/**
 * Saves a section and returns its new version. History and content are written
 * by a single statement, so one never goes without the other. `base` is the
 * version the editor started from ('' when nothing was saved yet): if another
 * tab saved in between, nothing is written and a ConflictError is thrown.
 */
export async function setSection(
  sectionKey: string,
  data: unknown,
  { keepHistory = true, base = null }: { keepHistory?: boolean; base?: string | null } = {},
): Promise<string> {
  await ensureSchema();
  const json = JSON.stringify(data);
  const sql = getSql();
  const rows = await sql`
    WITH current AS (
      SELECT data, updated_at FROM content_sections WHERE section_key = ${sectionKey} FOR UPDATE
    ),
    allowed AS (
      SELECT 1 WHERE ${base}::text IS NULL OR COALESCE((SELECT updated_at::text FROM current), '') = ${base}::text
    ),
    archived AS (
      INSERT INTO content_history (section_key, data)
      SELECT ${sectionKey}, data FROM current WHERE ${keepHistory}::boolean AND EXISTS (SELECT 1 FROM allowed)
    )
    INSERT INTO content_sections (section_key, data, updated_at)
    SELECT ${sectionKey}, ${json}::jsonb, now() WHERE EXISTS (SELECT 1 FROM allowed)
    ON CONFLICT (section_key)
    DO UPDATE SET data = EXCLUDED.data, updated_at = EXCLUDED.updated_at
    RETURNING updated_at::text AS version
  `;
  if (rows.length === 0) throw new ConflictError();
  if (keepHistory) {
    // Only the latest versions are kept.
    await sql`
      DELETE FROM content_history
      WHERE section_key = ${sectionKey}
        AND id NOT IN (SELECT id FROM content_history WHERE section_key = ${sectionKey} ORDER BY saved_at DESC, id DESC LIMIT ${HISTORY_KEPT})
    `;
  }
  return rows[0].version as string;
}

// Atomic increment, so concurrent visits never lose a count to a race between
// two read-then-write requests.
/** Totals, visits by origin, and one count per day (UTC, Abidjan's time) for the dashboard's chart, and openings by project. */
export type StatKey = 'visitCount' | 'cvCount' | `from_${Source}` | `day_${string}` | `cvday_${string}` | `project_${string}`;

export async function incrementStat(key: StatKey): Promise<void> {
  await ensureSchema();
  await getSql()`
    INSERT INTO content_sections (section_key, data, updated_at)
    VALUES ('stats', jsonb_build_object(${key}::text, 1), now())
    ON CONFLICT (section_key)
    DO UPDATE SET
      data = jsonb_set(
        content_sections.data,
        ARRAY[${key}::text],
        to_jsonb(COALESCE((content_sections.data->>${key}::text)::int, 0) + 1)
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

/** Everything the weekly backup holds, for a copy taken by hand from /admin. */
export async function exportContent(): Promise<{ takenAt: string; sections: unknown[]; history: unknown[] }> {
  await ensureSchema();
  const sql = getSql();
  const sections = await sql`SELECT section_key, data, updated_at FROM content_sections ORDER BY section_key`;
  const history = await sql`SELECT id, section_key, data, saved_at FROM content_history ORDER BY saved_at DESC`;
  return { takenAt: new Date().toISOString(), sections, history };
}
