// Puts the sections of a backup file back in the database.
// Usage: `npm run restore -- backups/content-….json --yes`
// With --check instead of --yes, only proves the file could be restored, without
// touching the database (the Sunday backup runs it on each new copy).
import { readFileSync } from 'node:fs';
import { connect } from './db.mts';

// Without these the site would fall back to its built-in text: a copy missing them is not a backup.
const NEEDED = ['header', 'projects'];

const file = process.argv.find((arg) => arg.endsWith('.json'));
const checkOnly = process.argv.includes('--check');
if (!file || !(checkOnly || process.argv.includes('--yes'))) {
  console.error('Usage : npm run restore -- backups/content-<date>.json --yes  (remplace le contenu en ligne)');
  console.error('        npm run restore -- backups/content-<date>.json --check  (vérifie sans rien écrire)');
  process.exit(1);
}

const backup = JSON.parse(readFileSync(file, 'utf8')) as { sections: { section_key: string; data: unknown }[] };

const problems: string[] = [];
if (!Array.isArray(backup.sections) || backup.sections.length === 0) problems.push('aucune section');
const rows = Array.isArray(backup.sections) ? backup.sections : [];
for (const row of rows) {
  if (typeof row.section_key !== 'string' || !row.section_key) problems.push('une section sans nom');
  else if (row.data === null || typeof row.data !== 'object') problems.push(`« ${row.section_key} » sans contenu`);
}
const keys = new Set(rows.map((row) => row.section_key));
for (const key of NEEDED) if (!keys.has(key)) problems.push(`section « ${key} » absente`);
if (problems.length > 0) {
  console.error(`Sauvegarde inutilisable (${file}) : ${problems.join(', ')}.`);
  process.exit(1);
}
if (checkOnly) {
  const projects = rows.find((row) => row.section_key === 'projects')?.data;
  console.log(`Sauvegarde restaurable : ${rows.length} section(s)${Array.isArray(projects) ? `, ${projects.length} projet(s)` : ''}.`);
  process.exit(0);
}
const sql = connect();
for (const row of backup.sections) {
  await sql`
    INSERT INTO content_sections (section_key, data, updated_at) VALUES (${row.section_key}, ${JSON.stringify(row.data)}::jsonb, now())
    ON CONFLICT (section_key) DO UPDATE SET data = EXCLUDED.data, updated_at = now()
  `;
}
console.log(`${backup.sections.length} section(s) restaurée(s) depuis ${file}.`);
