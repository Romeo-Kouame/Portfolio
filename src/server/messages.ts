import 'server-only';
import { getSql } from './db';

// Every message from the contact form is written here before any e-mail is
// tried: when the mail provider fails, the message is still in /admin.

export interface NewMessage {
  name: string;
  email: string;
  phone: string;
  topic: string;
  message: string;
  lang: string;
}

export interface StoredMessage extends NewMessage {
  id: number;
  mailed: boolean;
  read: boolean;
  at: string;
}

let ready: Promise<unknown> | null = null;
function ensureTable(): Promise<unknown> {
  if (!ready) {
    ready = getSql()`
      CREATE TABLE IF NOT EXISTS contact_messages (
        id BIGSERIAL PRIMARY KEY,
        name TEXT NOT NULL,
        email TEXT NOT NULL,
        phone TEXT NOT NULL DEFAULT '',
        topic TEXT NOT NULL DEFAULT '',
        message TEXT NOT NULL,
        lang TEXT NOT NULL DEFAULT 'fr',
        mailed BOOLEAN NOT NULL DEFAULT false,
        read_at TIMESTAMPTZ,
        created_at TIMESTAMPTZ NOT NULL DEFAULT now()
      )
    `.catch((err: unknown) => {
      ready = null;
      throw err;
    });
  }
  return ready;
}

export async function storeMessage(m: NewMessage): Promise<number> {
  await ensureTable();
  const rows = await getSql()`
    INSERT INTO contact_messages (name, email, phone, topic, message, lang)
    VALUES (${m.name}, ${m.email}, ${m.phone}, ${m.topic}, ${m.message}, ${m.lang})
    RETURNING id
  `;
  return Number(rows[0].id);
}

export async function markMailed(id: number): Promise<void> {
  await getSql()`UPDATE contact_messages SET mailed = true WHERE id = ${id}`;
}

export async function listMessages(limit = 200): Promise<StoredMessage[]> {
  await ensureTable();
  const rows = await getSql()`SELECT * FROM contact_messages ORDER BY id DESC LIMIT ${limit}`;
  return rows.map((row) => ({
    id: Number(row.id),
    name: row.name as string,
    email: row.email as string,
    phone: row.phone as string,
    topic: row.topic as string,
    message: row.message as string,
    lang: row.lang as string,
    mailed: Boolean(row.mailed),
    read: row.read_at !== null,
    at: new Date(row.created_at as string).toISOString(),
  }));
}

export async function setRead(id: number, read: boolean): Promise<void> {
  await ensureTable();
  await getSql()`UPDATE contact_messages SET read_at = CASE WHEN ${read}::boolean THEN now() ELSE NULL END WHERE id = ${id}`;
}

export async function deleteMessage(id: number): Promise<void> {
  await ensureTable();
  await getSql()`DELETE FROM contact_messages WHERE id = ${id}`;
}
