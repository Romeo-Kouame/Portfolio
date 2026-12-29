import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('motion', 'off');
    localStorage.removeItem('projects-view');
  });
});

type Page = import('@playwright/test').Page;
const polo = (page: Page) => page.locator('article').filter({ has: page.getByRole('heading', { name: 'Polo ESATIC' }) });

test('the gallery is the default view; a card shows one sentence and three points', async ({ page }) => {
  await page.goto('/projets');
  await expect(page.getByRole('button', { name: 'Galerie' })).toHaveAttribute('aria-pressed', 'true');
  const card = polo(page);
  await expect(card.getByText('Commerce · 2026 · Livré')).toBeVisible();
  await expect(card.getByRole('listitem')).toHaveCount(3);
});

test('the whole card leads to the case study', async ({ page }) => {
  await page.goto('/projets');
  await polo(page).getByRole('listitem').first().click({ force: true });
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
  const order = ['Rôle', 'L’équipe', 'Durée', 'Date', 'Statut', 'Domaine', 'Description', 'Pour qui', 'Technologies'];
  for (const path of ['/projets/polo-esatic', '/projets/aukaz', '/projets/it-gala']) {
    await page.goto(path);
    const labels = await page.getByRole('region', { name: 'Fiche du projet' }).locator('dt').allTextContents();
    expect(labels).toContain('Description');
    expect(labels).toEqual(order.filter((label) => labels.includes(label)));
  }
});

test('a project says its problem, its decision and its result first, then the five steps', async ({ page }) => {
  await page.goto('/projets/polo-esatic');
  await expect(page.getByText('Vendre un polo sans compte client et sans faux paiements.').first()).toBeVisible();
  const approach = page.getByRole('region', { name: 'Ma démarche' });
  await expect(approach.locator('dt')).toHaveText(['Comprendre', 'Cadrer', 'Construire', 'Vérifier', 'Livrer']);
  await expect(page.getByRole('region', { name: 'La décision clé' }).getByText('Une API de paiement')).toBeVisible();
});
