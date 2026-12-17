import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const PAGES = ['/', '/projets', '/projets/polo-esatic', '/parcours', '/a-propos', '/contact', '/cv', '/en', '/en/projets/polo-esatic'];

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

test('a project page tells problem, solution, stack and why, duration and link', async ({ page }) => {
  await page.goto('/projets/polo-esatic');
  for (const name of ['Le problème', 'La solution', 'La stack, et pourquoi']) {
    await expect(page.getByRole('heading', { level: 2, name })).toBeVisible();
  }
  await expect(page.getByText('Durée').first()).toBeVisible();
  await expect(page.getByRole('link', { name: /Voir le projet/ })).toHaveAttribute('href', /^https:\/\//);
  await expect(page.getByRole('navigation', { name: 'Fil d’Ariane' })).toBeVisible();
});
