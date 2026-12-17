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

test('switching language keeps the page', async ({ page, isMobile }) => {
  test.skip(isMobile, 'the language link sits in the menu on phones');
  await page.goto('/parcours');
  await page
    .getByRole('banner')
    .getByRole('link', { name: /Read in English/ })
    .click();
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

test('the blueprint night theme has no accessibility violation', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('theme', 'dark');
    localStorage.setItem('motion', 'off');
  });
  for (const path of ['/', '/projets/polo-esatic', '/contact']) {
    await page.goto(path);
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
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

test('a number key pressed while the page loads still opens the page', async ({ page, isMobile }) => {
  test.skip(isMobile, 'number keys are a keyboard feature');
  await page.goto('/', { waitUntil: 'commit' });
  await page.locator('header a[aria-keyshortcuts="1"]').waitFor({ state: 'attached' });
  await page.keyboard.press('1');
  await expect(page).toHaveURL(/\/projets$/);
});
