// Prints the /cv page (French and English) to PDF, so the downloadable CV
// always matches the site. Needs the site running: `npm run build && npm start`,
// then `npm run cv:pdf` (or BASE_URL=https://… npm run cv:pdf).
// An existing PDF is kept (it may be a CV written by hand): pass --force to
// replace it.
import { existsSync } from 'node:fs';
import { chromium } from '@playwright/test';

const force = process.argv.includes('--force');

const base = process.env.BASE_URL || 'http://localhost:3000';
const targets = [
  { path: '/cv', file: 'public/files/CV-Adjoussou-Romeo-Kouame.pdf' },
  { path: '/en/cv', file: 'public/files/CV-Adjoussou-Romeo-Kouame-EN.pdf' },
];

const browser = await chromium.launch({ channel: process.env.CI ? undefined : 'chrome' });
const page = await browser.newPage();
for (const target of targets) {
  if (existsSync(target.file) && !force) {
    console.log(`${target.file} existe déjà : gardé (--force pour le remplacer).`);
    continue;
  }
  await page.goto(`${base}${target.path}`, { waitUntil: 'networkidle' });
  await page.emulateMedia({ media: 'print' });
  await page.pdf({ path: target.file, format: 'A4', printBackground: true, margin: { top: '14mm', bottom: '14mm', left: '12mm', right: '12mm' } });
  console.log(`${target.path} → ${target.file}`);
}
await browser.close();
