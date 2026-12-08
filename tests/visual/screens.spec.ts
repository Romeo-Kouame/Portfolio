import { expect, test } from '@playwright/test';

const SCREENS = [
  { name: 'home', path: '/' },
  { name: 'projets', path: '/projets' },
  { name: 'polo', path: '/projets/polo-esatic' },
  { name: 'parcours', path: '/parcours' },
  { name: 'a-propos', path: '/a-propos' },
  { name: 'contact', path: '/contact' },
];

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('motion', 'off');
    localStorage.setItem('theme', 'light');
  });
});

for (const screen of SCREENS) {
  test(screen.name, async ({ page }) => {
    await page.goto(screen.path);
    await page.evaluate(() => document.fonts.ready);
    // The live clock changes every minute.
    await expect(page).toHaveScreenshot(`${screen.name}.png`, { fullPage: true, mask: [page.locator('time')] });
  });
}
