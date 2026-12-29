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

test('the five steps of the method are all told, before the projects, each with a real project', async ({ page }) => {
  await page.goto('/#methode');
  const method = page.locator('#methode');
  await expect(method.getByRole('heading', { level: 3 })).toHaveText(['Comprendre', 'Cadrer', 'Construire', 'Vérifier', 'Livrer']);
  await expect(method.getByRole('link', { name: 'Polo ESATIC' }).first()).toBeVisible();
  const order = await page.evaluate(() => [...document.querySelectorAll('#methode, #realisations')].map((section) => section.id));
  expect(order).toEqual(['methode', 'realisations']);
  await method.getByRole('link', { name: 'Ma façon de travailler en détail' }).click();
  await expect(page).toHaveURL(/\/methode$/, { timeout: 15_000 });
});

test('three projects pile up like folders, each over the one before, and a tab brings its project back', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const folders = page.locator('[data-folder]:visible');
  // Three projects, then the folder that leads to all of them.
  await expect(folders).toHaveCount(4);
  const last = folders.last();
  await expect(last.getByRole('link', { name: /^Voir les \d+ projets$/ })).toHaveAttribute('href', /\/projets$/);
  // The sections above take their real height as they are met, which can move the pile: aim again until it holds.
  await expect(async () => {
    await last.evaluate((node) => node.scrollIntoView({ block: 'end', behavior: 'instant' }));
    await expect(folders.first()).toHaveAttribute('data-under', '', { timeout: 1500 });
  }).toPass({ timeout: 15_000 });
  // Covered, the first folder still shows its tab, inside the screen.
  const tab = folders.first().getByRole('heading', { level: 3 });
  await expect(tab).toBeInViewport();
  const at = await tab.boundingBox();
  await page.mouse.click((at?.x ?? 0) + 30, (at?.y ?? 0) + 12);
  await expect(folders.first()).not.toHaveAttribute('data-under', '');
  // It was only brought back: the page did not change.
  await expect(page).toHaveURL(/\/$/);
});

test('without animations the folders are a plain list', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('motion', 'off'));
  await page.goto('/');
  await expect(page.locator('[data-folder]').first()).not.toHaveCSS('position', 'sticky');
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
