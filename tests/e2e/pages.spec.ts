import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

// Kilobytes of compressed JavaScript the home page may load, sky included.
const JS_BUDGET = 280;

const PAGES = [
  '/',
  '/projets',
  '/projets/polo-esatic',
  '/methode',
  '/parcours',
  '/a-propos',
  '/contact',
  '/cv',
  '/accessibilite',
  '/confidentialite',
  '/en',
  '/en/projets',
  '/en/projets/polo-esatic',
  '/en/methode',
  '/en/parcours',
  '/en/a-propos',
  '/en/contact',
];

// Animations off, so what is checked is the settled page.
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('motion', 'off'));
});

for (const path of PAGES) {
  test(`${path} loads, has one h1 and no accessibility violation`, async ({ page }) => {
    const response = await page.goto(path);
    expect(response?.status()).toBe(200);
    await expect(page.locator('h1')).toHaveCount(1);
    const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
    const summary = results.violations.map((v) => `${v.id} (${v.nodes.length}) : ${v.nodes[0]?.target.join(' ')}`);
    expect(summary, summary.join('\n')).toEqual([]);
  });

  test(`${path} never scrolls sideways`, async ({ page }) => {
    await page.goto(path);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow).toBeLessThanOrEqual(1);
  });
}

test('unknown pages answer 404 with suggestions', async ({ page }) => {
  const response = await page.goto('/cette-page-nexiste-pas');
  expect(response?.status()).toBe(404);
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(page.getByRole('navigation', { name: /projets à regarder/i })).toBeVisible();
});

test('the removed projects are gone', async ({ page }) => {
  await page.goto('/projets');
  await expect(page.getByText('ELEPHANT Santé')).toHaveCount(0);
  await expect(page.getByText('ERP / CRM')).toHaveCount(0);
  expect((await page.goto('/projets/elephant-sante'))?.status()).toBe(404);
});

test('a project page tells problem, solution and result, and keeps how it was built one click away', async ({ page }) => {
  await page.goto('/projets/polo-esatic');
  for (const name of ['Le problème', 'La solution', 'Le résultat']) {
    await expect(page.getByRole('heading', { level: 2, name })).toBeVisible();
  }
  const stack = page.getByRole('heading', { level: 2, name: 'La stack, et pourquoi' });
  await expect(stack).toBeHidden();
  await page.locator('summary', { hasText: 'Comment je l’ai construit' }).click();
  await expect(stack).toBeVisible();
  await expect(page.getByText('Durée').first()).toBeVisible();
  await expect(page.getByRole('link', { name: /Voir le projet/ })).toHaveAttribute('href', /^https:\/\//);
  await expect(page.getByText(/min de lecture/)).toHaveCount(0);
});

test('the addresses made for machines answer', async ({ request }) => {
  const card = await request.get('/contact.vcf');
  expect(card.headers()['content-type']).toContain('text/vcard');
  expect(await card.text()).toContain('BEGIN:VCARD');
  expect((await request.get('/cv.pdf', { maxRedirects: 0 })).status()).toBe(302);
  expect((await request.get('/llms.txt')).status()).toBe(200);
  expect((await request.get('/.well-known/security.txt')).status()).toBe(200);
  expect(await (await request.get('/sitemap.xml')).text()).toContain('/en/accessibilite');
});

test('the home page stays light', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'Sizes are read the same way once.');
  await page.goto('/');
  await page.waitForLoadState('networkidle');
  const kilobytes = await page.evaluate(() =>
    Math.round(
      performance
        .getEntriesByType('resource')
        .filter((entry) => /\.js(\?|$)/.test(entry.name))
        .reduce((sum, entry) => sum + (entry as PerformanceResourceTiming).encodedBodySize, 0) / 1024,
    ),
  );
  expect(kilobytes, `${kilobytes} KB of JavaScript`).toBeLessThan(JS_BUDGET);
});
