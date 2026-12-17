import 'server-only';
import { getSql } from './db';

// What happened in the admin, and when: sign-ins, publications, restores.

export type JournalEvent = 'login' | 'login-failed' | 'logout-all' | 'password' | 'publish' | 'restore' | 'file-delete' | 'export';

export interface JournalEntry {
  id: number;
  event: JournalEvent;
  detail: string;
  at: string;
}

const KEPT = 300;

let ready: Promise<unknown> | null = null;
function ensureTable(): Promise<unknown> {
  if (!ready) {
    ready = getSql()`
      CREATE TABLE IF NOT EXISTS admin_journal (
        id BIGSERIAL PRIMARY KEY,
        event TEXT NOT NULL,
        detail TEXT NOT NULL DEFAULT '',
        at TIMESTAMPTZ NOT NULL DEFAULT now()
      )
    `.catch((err: unknown) => {
      ready = null;
      throw err;
    });
  }
  return ready;
}

/** Never throws: a full journal must not stop the owner from working. */
export async function note(event: JournalEvent, detail = ''): Promise<void> {
  try {
    await ensureTable();
    const sql = getSql();
    await sql`INSERT INTO admin_journal (event, detail) VALUES (${event}, ${detail.slice(0, 300)})`;
    await sql`DELETE FROM admin_journal WHERE id <= (SELECT max(id) FROM admin_journal) - ${KEPT}::bigint`;
  } catch (error) {
    console.error('Journal unavailable.', error);
  }
}

export async function readJournal(limit = 60): Promise<JournalEntry[]> {
  await ensureTable();
  const rows = await getSql()`SELECT id, event, detail, at FROM admin_journal ORDER BY id DESC LIMIT ${limit}`;
  return rows.map((row) => ({
    id: Number(row.id),
    event: row.event as JournalEvent,
    detail: row.detail as string,
    at: new Date(row.at as string).toISOString(),
  }));
}
