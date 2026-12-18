import { expect, test } from '@playwright/test';

// The home page in one column: the card, the tagline, then the sections in order.
test('the home page opens on the card and the tagline, and the card leads to contact', async ({ page }) => {
  const problems: string[] = [];
  page.on('pageerror', (error) => problems.push(error.message));
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  const card = page.getByRole('complementary', { name: 'Adjoussou Roméo Kouamé' });
  await expect(card).toBeVisible();
  for (const name of ['À propos', 'Parcours', 'Réalisations', 'Méthode', 'Outils', 'Contact']) {
    await expect(page.getByRole('heading', { level: 2, name, exact: true })).toBeAttached();
  }
  await card.getByRole('link', { name: 'Discutons' }).click();
  await expect(page).toHaveURL(/#contact$/);
  expect(problems).toEqual([]);
});

test('the method opens one step at a time', async ({ page }) => {
  await page.goto('/#methode');
  const steps = page.locator('#methode details');
  await expect(steps.first()).toHaveAttribute('open', '');
  await steps.nth(1).locator('summary').click();
  await expect(steps.nth(1)).toHaveAttribute('open', '');
  await expect(steps.first()).not.toHaveAttribute('open', '');
});

test('the card follows the projects as they cross the screen', async ({ page, isMobile }) => {
  test.skip(isMobile, 'the card is fixed beside the column on a wide screen only');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const card = page.locator('#card');
  await expect(card).not.toHaveAttribute('data-mode', 'work');
  await page.locator('[data-work="1"]').evaluate((node) => node.scrollIntoView({ block: 'center' }));
  await expect(card).toHaveAttribute('data-mode', 'work');
  await expect(card.locator('[data-pane="1"]')).toHaveAttribute('data-on', '');
  await page.locator('#accueil').evaluate((node) => node.scrollIntoView({ block: 'start' }));
  await expect(card).not.toHaveAttribute('data-mode', 'work');
});

// A shared link shows a title with the name and a light picture: some apps drop one over 300 KB.
test('every page gives link previews a title and a light picture', async ({ page, request }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop', 'The tags are the same on every screen.');
  for (const [path, title] of [
    ['/', 'Adjoussou Roméo Kouamé · Développeur Full-Stack, Big Data & IA'],
    ['/parcours', 'Parcours · Adjoussou Roméo Kouamé'],
    ['/outils', 'Outils · Adjoussou Roméo Kouamé'],
    ['/projets/polo-esatic', 'Polo ESATIC · Adjoussou Roméo Kouamé'],
  ]) {
    await page.goto(path);
    await expect(page.locator('meta[property="og:title"]')).toHaveAttribute('content', title);
    await expect(page.locator('meta[property="og:site_name"]')).toHaveAttribute('content', 'Adjoussou Roméo Kouamé');
    const image = new URL((await page.locator('meta[property="og:image"]').getAttribute('content')) || '');
    const response = await request.get(image.pathname + image.search);
    expect(response.status()).toBe(200);
    expect(response.headers()['content-type']).toBe('image/jpeg');
    expect((await response.body()).byteLength).toBeLessThan(300_000);
  }
});
