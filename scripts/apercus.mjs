// Photographs the live site as visitors see it: each page, on a phone and a
// computer, at night and by day. Used by .github/workflows/apercus.yml (monthly);
// the pictures serve for LinkedIn, the README, or to see the site change month after month.
// Usage: SITE=https://romeo-kouame.vercel.app node scripts/apercus.mjs
import { mkdirSync } from 'node:fs';
import { chromium } from 'playwright';

const SITE = (process.env.SITE || 'https://romeo-kouame.vercel.app').replace(/\/$/, '');
const OUT = process.env.OUT || 'apercus';
const PAGES = ['/', '/projets', '/parcours', '/a-propos', '/contact', '/en'];
const SCREENS = [
  { name: 'telephone', viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true },
  { name: 'ordinateur', viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 },
];
const THEMES = ['dark', 'light'];

mkdirSync(OUT, { recursive: true });
// Locally, PW_CHANNEL=chrome uses the installed Chrome instead of a downloaded one.
const browser = await chromium.launch(process.env.PW_CHANNEL ? { channel: process.env.PW_CHANNEL } : {});
let failed = 0;
for (const screen of SCREENS) {
  for (const theme of THEMES) {
    const context = await browser.newContext({ ...screen, colorScheme: theme, locale: 'fr-FR', reducedMotion: 'reduce' });
    // A settled page: no opening animation, no tip bubbles, no language offer.
    await context.addInitScript((chosen) => {
      localStorage.setItem('theme', chosen);
      localStorage.setItem('keys-hint', '1');
      localStorage.setItem('rail-peek', '1');
      localStorage.setItem('lang-hint', 'off');
      sessionStorage.setItem('seen', '1');
    }, theme);
    const page = await context.newPage();
    for (const path of PAGES) {
      const slug = path === '/' ? 'accueil' : path.slice(1).replace(/\//g, '-');
      try {
        await page.goto(`${SITE}${path}`, { waitUntil: 'networkidle', timeout: 45000 });
        await page.waitForTimeout(1500);
        await page.screenshot({ path: `${OUT}/${screen.name}-${theme === 'dark' ? 'sombre' : 'clair'}-${slug}.png` });
      } catch (error) {
        failed += 1;
        console.error(`${path} (${screen.name}, ${theme}) : ${error.message.split('\n')[0]}`);
      }
    }
    await context.close();
  }
}
await browser.close();
console.log(`${SCREENS.length * THEMES.length * PAGES.length - failed} capture(s) dans ${OUT}/`);
process.exit(failed > 0 ? 1 : 0);
