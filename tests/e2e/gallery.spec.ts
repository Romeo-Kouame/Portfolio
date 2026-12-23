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
  await expect(page.getByRole('heading', { level: 2, name: 'Études de cas' })).toHaveCount(0);
});

test('sheets told in full are the case studies, and every sheet opens on the same block', async ({ page }) => {
  await page.goto('/projets');
  const studies = page.getByRole('region', { name: 'Études de cas' });
  const others = page.getByRole('region', { name: 'Autres projets' });
  await expect(studies.getByRole('heading', { level: 3, name: 'Polo ESATIC' })).toBeVisible();
  await expect(others.getByRole('heading', { level: 3, name: 'AUKAZ' })).toBeVisible();
  // Known lines only, always in this order.
  const order = ['Domaine', 'Description', 'Pour qui', 'Rôle', 'Technologies', 'Durée', 'Date', 'Statut'];
  for (const path of ['/projets/polo-esatic', '/projets/aukaz', '/projets/it-gala', '/projets/edu-ci']) {
    await page.goto(path);
    const labels = await page.getByRole('region', { name: 'Fiche du projet' }).locator('dt').allTextContents();
    expect(labels.slice(0, 2)).toEqual(['Domaine', 'Description']);
    expect(labels).toEqual(order.filter((label) => labels.includes(label)));
  }
});
