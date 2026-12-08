// Puts the sections of a backup file back in the database.
// Usage: `npm run restore -- backups/content-….json --yes`
import { readFileSync } from 'node:fs';
import { connect } from './db.mts';

const file = process.argv.find((arg) => arg.endsWith('.json'));
if (!file || !process.argv.includes('--yes')) {
  console.error('Usage : npm run restore -- backups/content-<date>.json --yes  (remplace le contenu en ligne)');
  process.exit(1);
}

const backup = JSON.parse(readFileSync(file, 'utf8')) as { sections: { section_key: string; data: unknown }[] };
const sql = connect();
for (const row of backup.sections) {
  await sql`
    INSERT INTO content_sections (section_key, data, updated_at) VALUES (${row.section_key}, ${JSON.stringify(row.data)}::jsonb, now())
    ON CONFLICT (section_key) DO UPDATE SET data = EXCLUDED.data, updated_at = now()
  `;
}
console.log(`${backup.sections.length} section(s) restaurée(s) depuis ${file}.`);
