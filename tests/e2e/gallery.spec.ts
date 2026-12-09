import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('motion', 'off');
    localStorage.removeItem('projects-view');
  });
});

type Page = import('@playwright/test').Page;
const polo = (page: Page) => page.locator('article').filter({ has: page.getByRole('heading', { name: 'Polo ESATIC' }) });
const sheetOf = async (page: Page) => {
  const id = await polo(page)
    .getByRole('button', { name: /L’essentiel de/ })
    .getAttribute('aria-controls');
  return page.locator(`[id="${id}"]`);
};

test('the gallery is the default view and shows the essentials on hover', async ({ page, isMobile }) => {
  test.skip(isMobile, 'No hover on touch screens.');
  await page.goto('/projets');
  await expect(page.getByRole('button', { name: 'Galerie' })).toHaveAttribute('aria-pressed', 'true');
  const tile = polo(page);
  const sheet = await sheetOf(page);
  await expect(sheet).toHaveCSS('opacity', '0');
  await tile.hover();
  await expect(sheet).toHaveCSS('opacity', '1');
  await expect(sheet.getByText(/sans créer de compte/)).toBeVisible();
  await expect(sheet.getByText('Pour qui')).toBeVisible();
  await sheet.getByRole('link', { name: 'Lire l’étude de cas' }).click();
  await expect(page).toHaveURL(/\/projets\/polo-esatic$/, { timeout: 15_000 });
});

test('the + button opens and closes the essentials (touch and keyboard)', async ({ page }) => {
  await page.goto('/projets');
  const tile = polo(page);
  const peek = tile.getByRole('button', { name: /L’essentiel de Polo ESATIC/ });
  await expect(peek).toHaveAttribute('aria-expanded', 'false');
  const sheet = await sheetOf(page);
  await peek.click();
  await expect(peek).toHaveAttribute('aria-expanded', 'true');
  await expect(sheet).toHaveCSS('opacity', '1');
  await expect(sheet.getByRole('link', { name: 'Lire l’étude de cas' })).toBeVisible();
  await peek.click();
  await expect(peek).toHaveAttribute('aria-expanded', 'false');
});

test('projects can be ordered by date', async ({ page }) => {
  await page.goto('/projets');
  await page.getByLabel('Ordre').selectOption('recent');
  await expect(page.getByRole('heading', { level: 2, name: 'Plus récents' })).toBeVisible();
  await expect(page.getByRole('heading', { level: 2, name: 'Projets phares' })).toHaveCount(0);
});
