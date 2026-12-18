// Brings the saved content in line with the current site, without touching
// anything written by hand in /admin:
//  - removes the projects the owner asked to take down;
//  - fills the new project fields (stack and why, duration, role, sector, summary, audience,
//    screenshots, demo link)
//    from the defaults when they are still empty;
//  - writes technology names one way (React, not "React JS");
//  - drops links to a GitHub account that does not exist, and a website
//    address typed as a technology.
// Safe to run several times. Usage: `npm run migrate` (add --dry-run to only print).
import { projectsData } from '../src/data/defaults.ts';
import { normalizeTags } from '../src/lib/tech.ts';
import { connect } from './db.mts';

const REMOVED = [/^erp\s*\/\s*crm/i, /^elephant\s+sant/i];
const FILLED = ['stackWhy', 'duration', 'role', 'sector', 'domain', 'summary', 'audience', 'images', 'demo'] as const;
// Answers 404: the account is github.com/Romeo-Kouame.
const DEAD_LINKS = [/^https?:\/\/(www\.)?github\.com\/RomeoKouame\/?$/i];
const dryRun = process.argv.includes('--dry-run');

type Project = Record<string, unknown> & { id: number; projectName?: string; tags?: string[] };

const empty = (value: unknown) =>
  value === undefined ||
  value === null ||
  value === '' ||
  (Array.isArray(value) && value.length === 0) ||
  (!Array.isArray(value) && typeof value === 'object' && !Object.values(value as object).some((v) => typeof v === 'string' && v.trim()));

const sql = connect();
const rows = await sql`SELECT data FROM content_sections WHERE section_key = 'projects'`;
if (rows.length === 0) {
  console.log('Aucun projet enregistré en base : le site affiche les projets par défaut, déjà à jour.');
  process.exit(0);
}

const saved = rows[0].data as Project[];
const kept = saved.filter((project) => !REMOVED.some((pattern) => pattern.test(String(project.projectName || ''))));
const removed = saved.length - kept.length;
let filled = 0;
let cleaned = 0;

const host = (url: unknown) =>
  String(url || '')
    .trim()
    .replace(/^https?:\/\//i, '')
    .replace(/^www\./i, '')
    .replace(/\/.*$/, '')
    .toLowerCase();

const next = kept.map((project) => {
  const name = String(project.projectName || '').toLowerCase();
  const fallback = projectsData.find((item) => item.projectName.toLowerCase() === name || item.id === project.id) as Project | undefined;
  const updated: Project = { ...project, tags: normalizeTags(project.tags) };
  for (const key of ['demo', 'code', 'video'] as const) {
    if (typeof updated[key] === 'string' && DEAD_LINKS.some((pattern) => pattern.test(String(updated[key]).trim()))) {
      updated[key] = '';
      cleaned += 1;
    }
  }
  const site = host(updated.demo);
  const tags = (updated.tags || []).filter((tag) => !site || tag.toLowerCase() !== site);
  cleaned += (updated.tags || []).length - tags.length;
  updated.tags = tags;
  if (fallback) {
    for (const key of FILLED) {
      if (empty(updated[key]) && !empty(fallback[key])) {
        updated[key] = fallback[key];
        filled += 1;
      }
    }
  }
  return updated;
});

console.log(
  `${removed} projet(s) retiré(s), ${filled} champ(s) complété(s), ${cleaned} lien(s) ou étiquette(s) erroné(s) retiré(s), ${next.length} projet(s) restant(s).`,
);
if (dryRun) {
  console.log('--dry-run : rien n’a été écrit.');
  process.exit(0);
}

// The current version goes to the history first, like a save from /admin.
await sql`CREATE TABLE IF NOT EXISTS content_history (id BIGSERIAL PRIMARY KEY, section_key TEXT NOT NULL, data JSONB NOT NULL, saved_at TIMESTAMPTZ NOT NULL DEFAULT now())`;
await sql`INSERT INTO content_history (section_key, data) SELECT section_key, data FROM content_sections WHERE section_key = 'projects'`;
await sql`UPDATE content_sections SET data = ${JSON.stringify(next)}::jsonb, updated_at = now() WHERE section_key = 'projects'`;
console.log('Migration enregistrée. Les pages se mettront à jour dans l’heure (ou au prochain enregistrement depuis /admin).');
