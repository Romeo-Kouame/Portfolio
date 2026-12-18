import { connectionString, getSql } from '@/server/db';
import { mailerConfigured } from '@/server/mailer';

export const dynamic = 'force-dynamic';

/**
 * Whether each part the site leans on answers: the database, e-mail and image storage.
 * Only yes or no, never a value: the watch workflow reads it, and so can anyone.
 */
export async function GET() {
  let db = false;
  if (connectionString()) {
    try {
      await Promise.race([getSql()`SELECT 1`, new Promise((_, fail) => setTimeout(() => fail(new Error('timeout')), 5000))]);
      db = true;
    } catch {
      db = false;
    }
  }
  const mail = mailerConfigured();
  const images = Boolean(process.env.BLOB_READ_WRITE_TOKEN);
  return Response.json({ ok: db, db, mail, images }, { status: db ? 200 : 503, headers: { 'Cache-Control': 'no-store' } });
}
