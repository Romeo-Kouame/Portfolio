import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('motion', 'off');
    localStorage.removeItem('projects-view');
  });
});

type Page = import('@playwright/test').Page;
const polo = (page: Page) => page.locator('article').filter({ has: page.getByRole('heading', { name: 'Polo ESATIC' }) });

test('the gallery is the default view; a card shows one sentence and three technologies', async ({ page }) => {
  await page.goto('/projets');
  await expect(page.getByRole('button', { name: 'Galerie' })).toHaveAttribute('aria-pressed', 'true');
  const tile = polo(page);
  await expect(tile.getByText(/sans créer de compte/)).toBeVisible();
  await expect(tile.getByRole('list', { name: 'Technologies' }).getByRole('listitem')).toHaveCount(3);
  await expect(tile.getByText(/tests automatisés/)).toHaveCount(0);
});

test('the whole card leads to the case study', async ({ page }) => {
  await page.goto('/projets');
  await polo(page).getByRole('link', { name: 'Polo ESATIC' }).click();
  await expect(page).toHaveURL(/\/projets\/polo-esatic$/, { timeout: 15_000 });
});

test('projects can be ordered by date', async ({ page }) => {
  await page.goto('/projets');
  await page.getByLabel('Ordre').selectOption('recent');
  await expect(page.getByRole('heading', { level: 2, name: 'Plus récents' })).toBeVisible();
  await expect(page.getByRole('heading', { level: 2, name: 'Projets phares' })).toHaveCount(0);
});
