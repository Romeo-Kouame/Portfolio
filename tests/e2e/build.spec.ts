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

test('three projects settle on one another, and the edge of a covered one brings it back', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const cards = page.locator('[data-pile="home"] > li');
  await expect(cards).toHaveCount(3);
  await expect(cards.first().getByRole('listitem')).toHaveCount(3);
  await expect(page.locator('#realisations').getByRole('link', { name: /^Voir les \d+ projets$/ })).toHaveAttribute('href', /\/projets$/);
  const top = async (i: number) => (await cards.nth(i).boundingBox())?.y ?? 0;
  // The sections above take their real height as they are met, which can move the pile: aim again until it holds.
  await expect(async () => {
    await cards.last().evaluate((node) => node.scrollIntoView({ block: 'end', behavior: 'instant' }));
    await page.evaluate(() => {
      const list = document.querySelector('[data-pile="home"]') as HTMLElement;
      const last = list.lastElementChild as HTMLElement;
      const height = last.offsetHeight + parseFloat(getComputedStyle(list).rowGap);
      window.scrollTo({ top: window.scrollY + list.getBoundingClientRect().top + 2 * height - parseFloat(getComputedStyle(last).top), behavior: 'instant' });
    });
    // Each one shows its coloured edge, twelve pixels above the next.
    expect(Math.abs((await top(1)) - (await top(0)) - 12)).toBeLessThan(2);
    expect(Math.abs((await top(2)) - (await top(1)) - 12)).toBeLessThan(2);
  }).toPass({ timeout: 15_000 });
  const box = await cards.first().boundingBox();
  await page.mouse.click((box?.x ?? 0) + (box?.width ?? 0) / 2, (box?.y ?? 0) + 6);
  await expect.poll(async () => (await top(1)) - (await top(0))).toBeGreaterThan(150);
  // It was only brought back: the page did not change.
  await expect(page).toHaveURL(/\/$/);
});

test('without animations the projects are a plain list', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('motion', 'off'));
  await page.goto('/');
  await expect(page.locator('[data-pile] > li').first()).not.toHaveCSS('position', 'sticky');
});

test('the card follows the projects as they cross the screen', async ({ page, isMobile }) => {
  test.skip(isMobile, 'the card is fixed beside the column on a wide screen only');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const card = page.locator('#card');
  await expect(card).not.toHaveAttribute('data-mode', 'work');
  await expect(async () => {
    await page
      .locator('[data-pile="home"] > li')
      .nth(1)
      .evaluate((node) => node.scrollIntoView({ block: 'center' }));
    await expect(card).toHaveAttribute('data-mode', 'work', { timeout: 1500 });
    await expect(card.locator('[data-pane="1"]')).toHaveAttribute('data-on', '', { timeout: 1500 });
  }).toPass({ timeout: 15_000 });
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
