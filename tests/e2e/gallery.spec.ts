import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('motion', 'off');
    localStorage.removeItem('projects-view');
  });
});

type Page = import('@playwright/test').Page;
const polo = (page: Page) => page.locator('article').filter({ has: page.getByRole('heading', { name: 'Polo ESATIC' }) });

test('the gallery is the default view; a card shows one sentence and three technologies', async ({ page, isMobile }) => {
  test.skip(isMobile, 'A phone gets folders: see below.');
  await page.goto('/projets');
  await expect(page.getByRole('button', { name: 'Galerie' })).toHaveAttribute('aria-pressed', 'true');
  const tile = polo(page);
  await expect(tile.getByText(/sans créer de compte/)).toBeVisible();
  await expect(tile.getByRole('list', { name: 'Technologies' }).getByRole('listitem')).toHaveCount(3);
  await expect(tile.getByText(/tests automatisés/)).toHaveCount(0);
});

test('the whole card leads to the case study', async ({ page, isMobile }) => {
  test.skip(isMobile, 'A phone gets folders: see below.');
  await page.goto('/projets');
  await polo(page).getByRole('link', { name: 'Polo ESATIC' }).click();
  await expect(page).toHaveURL(/\/projets\/polo-esatic$/, { timeout: 15_000 });
});

test('projects can be ordered by date', async ({ page, isMobile }) => {
  test.skip(isMobile, 'A phone gets folders: see below.');
  await page.goto('/projets');
  await page.getByLabel('Ordre').selectOption('recent');
  await expect(page.getByRole('heading', { level: 2, name: 'Plus récents' })).toBeVisible();
  await expect(page.getByRole('heading', { level: 2, name: 'Études de cas' })).toHaveCount(0);
});

test('sheets told in full are the case studies, and every sheet opens on the same block', async ({ page, isMobile }) => {
  await page.goto('/projets');
  if (!isMobile) {
    const studies = page.getByRole('region', { name: 'Études de cas' });
    const others = page.getByRole('region', { name: 'Autres projets' });
    await expect(studies.getByRole('heading', { level: 3, name: 'Polo ESATIC' })).toBeVisible();
    await expect(others.getByRole('heading', { level: 3, name: 'AUKAZ' })).toBeVisible();
  }
  // Known lines only, always in this order.
  const order = ['Rôle', 'L’équipe', 'Durée', 'Date', 'Statut', 'Domaine', 'Description', 'Pour qui', 'Technologies'];
  for (const path of ['/projets/polo-esatic', '/projets/aukaz', '/projets/it-gala']) {
    await page.goto(path);
    const labels = await page.getByRole('region', { name: 'Fiche du projet' }).locator('dt').allTextContents();
    expect(labels).toContain('Description');
    expect(labels).toEqual(order.filter((label) => labels.includes(label)));
  }
});

test('on a phone the projects are closed folders, filed by domain, open one at a time', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'Wide screens show the cards.');
  await page.goto('/projets');
  const folder = (name: string) => page.locator('details').filter({ has: page.locator('summary', { hasText: name }) });
  const study = folder('Polo ESATIC').getByRole('link', { name: /Polo ESATIC/ });
  await expect(study).toBeHidden();
  await folder('Polo ESATIC').locator('summary').click();
  await expect(study).toBeVisible();
  await folder('AUKAZ').locator('summary').click();
  await expect(study).toBeHidden();
  await folder('Polo ESATIC').locator('summary').click();
  await study.click();
  await expect(page).toHaveURL(/\/projets\/polo-esatic$/, { timeout: 15_000 });
});

test('a project says its problem, its decision and its result first, then the five steps', async ({ page }) => {
  await page.goto('/projets/polo-esatic');
  await expect(page.getByText('Vendre un polo sans compte client et sans faux paiements.').first()).toBeVisible();
  const approach = page.getByRole('region', { name: 'Ma démarche' });
  await expect(approach.locator('dt')).toHaveText(['Comprendre', 'Cadrer', 'Construire', 'Vérifier', 'Livrer']);
  await expect(page.getByRole('region', { name: 'La décision clé' }).getByText('Une API de paiement')).toBeVisible();
});
