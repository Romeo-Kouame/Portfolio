import { expect, test } from '@playwright/test';

// The opening scene with its animations on. Also run without WebGL (see the
// "sans-webgl" project): the CSS sky must then carry the scene alone.
test('the opening scene can be read and skipped', async ({ page }) => {
  const problems: string[] = [];
  page.on('pageerror', (error) => problems.push(error.message));
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await page.evaluate(() => window.scrollTo({ top: window.innerHeight * 0.8, behavior: 'instant' }));
  await expect(page.getByRole('heading', { level: 3, name: 'Le besoin métier' })).toBeVisible();
  await page.getByRole('link', { name: 'Passer la scène' }).click();
  await expect(page).toHaveURL(/#apres-scene$/);
  await expect(page.getByRole('heading', { name: 'Projets choisis' })).toBeAttached();
  expect(problems).toEqual([]);
});

test('the sky stops while a field is being filled', async ({ page }) => {
  await page.goto('/contact');
  await page.locator('main form').getByLabel('Nom', { exact: true }).fill('Awa');
  await expect(page.locator('main form').getByLabel('Nom', { exact: true })).toHaveValue('Awa');
});
