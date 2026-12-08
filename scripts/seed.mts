// Pushes the default content (src/data/defaults.ts) into the database, for
// every section not saved there yet. Sections already edited in /admin are
// left untouched.
// Usage: `vercel env pull .env.local`, then `npm run seed`.
import {
  certificationsData,
  contactInfoData,
  educationData,
  experienceData,
  headerData,
  languagesData,
  projectsData,
  skillsData,
  usesData,
} from '../src/data/defaults.ts';
import { connect } from './db.mts';

const sql = connect();

const seedData: Record<string, unknown> = {
  header: headerData,
  contactInfo: contactInfoData,
  skills: skillsData,
  experiences: experienceData,
  education: educationData,
  projects: projectsData,
  languages: languagesData,
  testimonials: [],
  certifications: certificationsData,
  uses: usesData,
};

await sql`
  CREATE TABLE IF NOT EXISTS content_sections (
    section_key TEXT PRIMARY KEY,
    data JSONB NOT NULL,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
  )
`;

for (const [key, value] of Object.entries(seedData)) {
  const existing = await sql`SELECT 1 FROM content_sections WHERE section_key = ${key}`;
  if (existing.length > 0) {
    console.log(`- ${key} : déjà présent, ignoré (modifiez-le depuis /admin).`);
    continue;
  }
  await sql`INSERT INTO content_sections (section_key, data) VALUES (${key}, ${JSON.stringify(value)}::jsonb)`;
  console.log(`✓ ${key} : ajouté.`);
}
console.log('Terminé.');
