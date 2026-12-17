import { expect, test } from '@playwright/test';

// The home page read as a build-instruction book: step 1, its parts, the method.
test('the home page opens on step one, with its parts and the method', async ({ page }) => {
  const problems: string[] = [];
  page.on('pageerror', (error) => problems.push(error.message));
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(page.getByRole('complementary', { name: 'Les pièces de ce set' })).toBeVisible();
  await page.getByRole('list', { name: 'Les étapes de la méthode' }).getByRole('link').first().click();
  await expect(page).toHaveURL(/#etape-1$/);
  await expect(page.getByRole('heading', { level: 3, name: /Le besoin métier/ })).toBeVisible();
  expect(problems).toEqual([]);
});

test('pointing at the CV sets the new piece down', async ({ page, isMobile }) => {
  test.skip(isMobile, 'hover only');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const lift = page.locator('section[data-seat-host] svg[data-play] g:has(> g > g[data-state="new"])').first();
  const before = await lift.evaluate((node) => getComputedStyle(node).transform);
  await page.locator('section[data-seat-host] [data-seat-trigger] > *').first().hover();
  await expect.poll(() => lift.evaluate((node) => getComputedStyle(node).transform)).not.toBe(before);
});
