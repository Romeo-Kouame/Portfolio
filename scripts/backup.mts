// Saves every row of the content tables to a JSON file (backups/…).
// Messages from the contact form are left out on purpose: they are personal, and
// the weekly copy is kept as an artifact of the repository.
// Used by the weekly GitHub Action; can also be run by hand: `npm run backup`.
import { mkdirSync, writeFileSync } from 'node:fs';
import { connect } from './db.mts';

const sql = connect();
const sections = await sql`SELECT section_key, data, updated_at FROM content_sections ORDER BY section_key`;
let history: Record<string, unknown>[] = [];
try {
  history = await sql`SELECT id, section_key, data, saved_at FROM content_history ORDER BY saved_at DESC`;
} catch {
  // No history table yet.
}

const stamp = new Date().toISOString().replace(/[:.]/g, '-');
mkdirSync('backups', { recursive: true });
const file = `backups/content-${stamp}.json`;
writeFileSync(file, JSON.stringify({ takenAt: new Date().toISOString(), sections, history }, null, 2));
console.log(`${sections.length} section(s) et ${history.length} version(s) sauvegardées dans ${file}`);
