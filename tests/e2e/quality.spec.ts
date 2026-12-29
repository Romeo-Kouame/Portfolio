import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

// Kilobytes of HTML a page may weigh, drawings and React's payload included.
const HTML_BUDGET = 260;

test('the technology filter lives in the address and can be shared', async ({ page }) => {
  await page.goto('/projets?tech=django');
  await expect(page.getByRole('button', { name: 'Django', exact: true })).toHaveAttribute('aria-pressed', 'true');
  const count = page.locator('p[aria-live]');
  await expect(count).not.toContainText('9 projets');

  await page.getByRole('button', { name: 'Toutes', exact: true }).click();
  await expect(page).toHaveURL(/\/projets$/);
  await page.getByRole('button', { name: 'Python', exact: true }).click();
  await expect(page).toHaveURL(/\?tech=python$/);
});

test('six technologies first, the others on demand', async ({ page }) => {
  await page.goto('/projets');
  const chips = page.getByRole('group', { name: 'Filtrer par technologie' }).locator('button[aria-pressed]');
  await expect(chips).toHaveCount(7);
  await page.getByRole('button', { name: 'Plus de filtres' }).click();
  expect(await chips.count()).toBeGreaterThan(7);
  await page.getByRole('button', { name: 'Moins de filtres' }).click();
  await expect(chips).toHaveCount(7);
});

test('switching language keeps the page', async ({ page, isMobile }) => {
  test.skip(isMobile, 'the language link sits in the menu on phones');
  await page.goto('/parcours');
  await page.getByRole('link', { name: 'Read in English' }).first().click();
  await expect(page).toHaveURL(/\/en\/parcours$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
});

test('with reduced motion asked for, nothing keeps moving', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const running = await page.evaluate(() =>
    document
      .getAnimations()
      .filter((animation) => {
        const timing = animation.effect?.getComputedTiming();
        return animation.playState === 'running' && typeof timing?.duration === 'number' && timing.duration > 10;
      })
      .map((animation) => (animation as CSSAnimation).animationName || 'transition'),
  );
  expect(running).toEqual([]);
});

// Night is the default and is checked page by page; this is the day theme.
test('the light theme has no accessibility violation', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('theme', 'light');
    localStorage.setItem('motion', 'off');
  });
  for (const path of ['/', '/projets/polo-esatic', '/contact']) {
    await page.goto(path);
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
    const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
    const summary = results.violations.map((v) => `${path} ${v.id} (${v.nodes.length}) : ${v.nodes[0]?.target.join(' ')}`);
    expect(summary, summary.join('\n')).toEqual([]);
  }
});

test('no page grows past its HTML budget', async ({ request }) => {
  for (const path of ['/', '/projets', '/projets/polo-esatic', '/parcours']) {
    const response = await request.get(path);
    const size = (await response.body()).length / 1024;
    expect(size, `${path}: ${Math.round(size)} Ko`).toBeLessThan(HTML_BUDGET);
  }
});

test('a number key pressed while the page loads still leads to its section', async ({ page, isMobile }) => {
  test.skip(isMobile, 'number keys are a keyboard feature');
  await page.goto('/contact', { waitUntil: 'commit' });
  await page.locator('[data-keynav] a[aria-keyshortcuts="1"]').waitFor({ state: 'attached' });
  await page.keyboard.press('1');
  await expect(page).toHaveURL(/\/#realisations$/);
});

test('every page has a description a search engine can show whole', async ({ request }) => {
  for (const path of ['/', '/projets', '/projets/polo-esatic', '/parcours', '/a-propos', '/contact', '/en', '/en/projets/polo-esatic']) {
    const html = await (await request.get(path)).text();
    const description = /<meta name="description" content="([^"]*)"/.exec(html)?.[1] || '';
    expect(description.length, `${path}: « ${description} »`).toBeGreaterThanOrEqual(50);
    expect(description.length, `${path}: « ${description} »`).toBeLessThanOrEqual(170);
  }
});

test('the English pages show no French interface wording', async ({ page }) => {
  for (const path of ['/en', '/en/projets', '/en/contact']) {
    await page.goto(path);
    const text = await page.locator('body').innerText();
    for (const word of ['Télécharger', 'Projets phares', 'Écrire un message', 'Envoyer', 'Parcours', 'À propos']) {
      expect(text, `${path} shows « ${word} »`).not.toContain(word);
    }
  }
});

test('at 400 % zoom (320 px wide) nothing needs a sideways scroll', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  for (const path of ['/', '/projets', '/projets/polo-esatic', '/contact', '/cv']) {
    await page.goto(path);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow, path).toBeLessThanOrEqual(1);
  }
});

test('the CV prints without the site around it', async ({ page }) => {
  await page.goto('/cv');
  await page.emulateMedia({ media: 'print' });
  await expect(page.locator('body > header')).toBeHidden();
  await expect(page.locator('body > footer')).toBeHidden();
  await expect(page.locator('h1')).toBeVisible();
});

test('the projects can be followed as a feed', async ({ request }) => {
  const response = await request.get('/feed.json');
  expect(response.headers()['content-type']).toContain('application/feed+json');
  const feed = await response.json();
  expect(feed.version).toContain('jsonfeed.org');
  expect(feed.items.length).toBeGreaterThan(0);
  expect(feed.items[0].url).toContain('/projets/');
});

test.describe('a browser set to English', () => {
  test.use({ locale: 'en-US' });

  test('is offered the English version once, and can say no', async ({ page }) => {
    await page.goto('/projets');
    const hint = page.getByRole('region', { name: 'English version' });
    await expect(hint).toBeVisible({ timeout: 6000 });
    await expect(hint.getByRole('link', { name: 'Read in English' })).toHaveAttribute('href', '/en/projets');
    await hint.getByRole('button', { name: 'Close' }).click();
    await expect(hint).toBeHidden();
    await page.reload();
    await page.waitForTimeout(3000);
    await expect(page.getByRole('region', { name: 'English version' })).toBeHidden();
  });
});

test('the projects can be searched by name, sector or technology', async ({ page }) => {
  await page.goto('/projets');
  const search = page.getByRole('searchbox', { name: 'Chercher un projet' });
  await search.fill('polo');
  await expect(page).toHaveURL(/\?q=polo$/);
  await expect(page.locator('p[aria-live]')).toContainText(/^1 projet(?!s)/);
  await search.fill('zzzz');
  await expect(page.getByText('Aucun projet ne correspond à ce filtre.')).toBeVisible();
  await page.getByRole('button', { name: 'Effacer les filtres' }).click();
  await expect(search).toHaveValue('');
});
