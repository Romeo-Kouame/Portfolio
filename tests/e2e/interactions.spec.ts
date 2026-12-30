import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('motion', 'off'));
});

test('number keys lead to the sections and ? shows the shortcuts', async ({ page, isMobile }) => {
  test.skip(isMobile, 'Keyboard shortcuts are for desktop.');
  await page.goto('/contact');
  await page.keyboard.press('2');
  await expect(page).toHaveURL(/\/#parcours$/);
  await page.keyboard.press('1');
  await expect(page).toHaveURL(/#realisations$/);
  await page.keyboard.press('3');
  await expect(page).toHaveURL(/#a-propos$/);
  await page.keyboard.press('0');
  await expect(page).toHaveURL(/#accueil$/);
  await page.keyboard.press('Shift+?');
  await expect(page.getByRole('dialog', { name: 'Raccourcis clavier' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toBeHidden();
});

test('the skip link is the first stop and reaches the content', async ({ page, isMobile }) => {
  test.skip(isMobile, 'Tab navigation is checked on desktop.');
  await page.goto('/');
  await page.keyboard.press('Tab');
  const skip = page.getByRole('link', { name: 'Aller au contenu' });
  await expect(skip).toBeFocused();
  await page.keyboard.press('Enter');
  // On the home page it lands past the portrait card, on the opening.
  await expect(page).toHaveURL(/#accueil$/);
});

test('the contact form explains what is missing before sending', async ({ page }) => {
  await page.goto('/contact');
  const form = page.locator('main form');
  await form.getByRole('button', { name: 'Envoyer le message' }).click();
  await expect(form.getByLabel('Nom', { exact: true })).toBeFocused();
  await expect(form.getByText('Ce champ est requis.').first()).toBeVisible();
  await form.getByLabel('Nom', { exact: true }).fill('Test');
  await form.getByLabel('E-mail', { exact: true }).fill('pas-une-adresse');
  await form.getByRole('button', { name: 'Envoyer le message' }).click();
  // Said beside the field, and again in the summary at the top when there are several mistakes.
  await expect(form.locator('p', { hasText: 'Cette adresse e-mail ne semble pas valide.' })).toBeVisible();
});

test('coming from a case study starts the message with the project', async ({ page }) => {
  await page.goto('/contact?projet=polo-esatic');
  await expect(page.locator('main form').getByLabel('Message', { exact: true })).toHaveValue(/Polo ESATIC/);
});

test('the projects can be shown as a list and filtered by sector', async ({ page }) => {
  await page.goto('/projets');
  await page.getByRole('button', { name: 'Liste' }).click();
  await expect(page.locator('ol li').first()).toBeVisible();
  await page.getByLabel('Domaine').selectOption({ label: 'Immobilier' });
  await expect(page.getByRole('link', { name: 'Misoua' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'AUKAZ' })).toHaveCount(0);
});

test('a first visit is dark, even on a device set to light; the device is followed when asked', async ({ page, isMobile }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/');
  const html = page.locator('html');
  await expect(html).toHaveAttribute('data-theme', 'dark');
  test.skip(!isMobile, 'The three choices are in the menu of phones.');
  await page.getByRole('button', { name: 'Ouvrir le menu' }).click();
  const menu = page.getByRole('dialog', { name: 'Menu' });
  await expect(menu.getByRole('radio', { name: 'Sombre' })).toBeChecked();
  await menu.getByRole('radio', { name: 'Auto' }).check();
  await expect(html).toHaveAttribute('data-theme', 'light');
  await page.reload();
  await expect(html).toHaveAttribute('data-theme', 'light');
});

test('the career shows the logos of the schools and companies', async ({ page }) => {
  await page.goto('/parcours');
  const logos = page.locator('main img[src^="/images/logos/"]');
  await expect(logos).toHaveCount(7);
  await expect(page.getByRole('img', { name: 'ESTIA' })).toHaveCount(1);
  for (const logo of await logos.all()) {
    await logo.scrollIntoViewIfNeeded();
    await expect.poll(() => logo.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);
  }
});

test('the theme and animation switches are remembered', async ({ page, isMobile }) => {
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  if (isMobile) {
    await page.getByRole('button', { name: 'Ouvrir le menu' }).click();
    await page.getByRole('dialog', { name: 'Menu' }).getByRole('radio', { name: 'Clair' }).check();
  } else {
    await page.getByRole('button', { name: 'Passer en thème clair' }).click();
  }
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await expect(page.locator('html')).toHaveAttribute('data-motion', 'off');
});

test('the English pages are in English and link back to French', async ({ page }) => {
  await page.goto('/en/projets');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.locator('link[rel="alternate"][hreflang="fr"]')).toHaveAttribute('href', /\/projets$/);
});

test('the admin asks for a password', async ({ page }) => {
  await page.goto('/admin');
  await expect(page.getByLabel('Mot de passe')).toBeVisible();
});

test('the keyboard shortcuts can be turned off', async ({ page, isMobile }) => {
  test.skip(isMobile, 'Keyboard shortcuts are for desktop.');
  await page.goto('/contact');
  await page.getByRole('group', { name: 'Réglages et raccourcis' }).getByRole('button', { name: 'Réglages' }).click();
  await page.getByRole('switch', { name: /^Raccourcis clavier/ }).click();
  await expect(page.locator('html')).toHaveAttribute('data-keys', 'off');
  await page.keyboard.press('1');
  await page.waitForTimeout(600);
  await expect(page).toHaveURL(/\/contact$/);
});

test('the phone menu keeps the keyboard inside and gives it back', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'The menu button exists on small screens only.');
  await page.goto('/projets');
  const button = page.getByRole('button', { name: 'Ouvrir le menu' });
  await button.click();
  await expect(page.locator('body > main')).toHaveAttribute('inert', '');
  await page.keyboard.press('Escape');
  await expect(page.locator('body > main')).not.toHaveAttribute('inert', '');
  await expect(button).toBeFocused();
});

test('phones keep the ways to write at hand along the bottom, past the first screen', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'The bar is for phones and tablets.');
  await page.goto('/');
  const dock = page.getByRole('navigation', { name: 'Actions rapides' });
  await expect(dock).toHaveAttribute('data-hidden', '');
  await page.mouse.wheel(0, 1600);
  await expect(dock).not.toHaveAttribute('data-hidden', '');
  await expect(dock.getByRole('link', { name: 'Discutons' })).toHaveAttribute('href', '#contact');
});

test('a message survives a reload, and a failed send offers other ways', async ({ page }) => {
  await page.route('**/api/contact', (route) => route.fulfill({ status: 502, json: { error: 'Le message n’a pas pu être envoyé.' } }));
  await page.goto('/contact');
  const form = page.locator('main form');
  await form.getByRole('radio', { name: 'Une mission' }).check();
  await form.getByLabel('Nom', { exact: true }).fill('Awa');
  await form.getByLabel('E-mail', { exact: true }).fill('awa@example.com');
  await form.getByLabel('Message', { exact: true }).fill('Bonjour depuis le test');
  await page.reload();
  await expect(form.getByLabel('Message', { exact: true })).toHaveValue('Bonjour depuis le test');
  await expect(form.getByRole('radio', { name: 'Une mission' })).toBeChecked();
  await form.getByRole('button', { name: 'Envoyer le message' }).click();
  await expect(form.getByRole('alert')).toHaveText('Le message n’a pas pu être envoyé.');
  await expect(form.getByRole('link', { name: 'Par e-mail' })).toHaveAttribute('href', /^mailto:.*Bonjour%20depuis%20le%20test/);
  await expect(form.getByLabel('Message', { exact: true })).toHaveValue('Bonjour depuis le test');
});

test('the questions of each reason survive a reload and travel with the message', async ({ page }) => {
  const sent: Record<string, string>[] = [];
  await page.route('**/api/contact', (route) => {
    sent.push(route.request().postDataJSON() as Record<string, string>);
    return route.fulfill({ json: { ok: true } });
  });
  await page.goto('/contact');
  const form = page.locator('main form');
  await expect(form.getByLabel('Budget')).toBeHidden();
  // Side by side, the two lines to write on sit at the same height.
  const [name, email] = await Promise.all(['Nom', 'E-mail'].map((label) => form.getByLabel(label, { exact: true }).boundingBox()));
  if (name && email && email.x > name.x) expect(Math.abs(name.y + name.height - email.y - email.height)).toBeLessThan(1);
  await form.getByRole('radio', { name: 'Une mission' }).check();
  await form.getByLabel('Budget').fill('500 000 FCFA');
  await page.reload();
  await expect(form.getByLabel('Budget')).toHaveValue('500 000 FCFA');
  await expect(form.getByLabel('Budget')).toBeVisible();

  // Another reason: its own questions, and only their answers.
  await form.getByRole('radio', { name: 'Un poste' }).check();
  await expect(form.getByLabel('Budget')).toBeHidden();
  await form.getByLabel('Entreprise').fill('ACME');
  await form.getByLabel('Nom', { exact: true }).fill('Awa');
  await form.getByLabel('E-mail', { exact: true }).fill('awa@example.com');
  await form.getByLabel('Message', { exact: true }).fill('Bonjour');
  await form.getByRole('button', { name: 'Envoyer le message' }).click();
  await expect(page.getByText('sous 48 heures').first()).toBeVisible();
  expect(sent[0].message).toBe('Entreprise : ACME\n\nBonjour');
  expect(sent[0]).not.toHaveProperty('budget');

  // A second message starts clean.
  await page.getByRole('button', { name: 'Écrire un autre message' }).click();
  await expect(form.getByLabel('Budget')).toBeHidden();
  await expect(form.getByLabel('Entreprise')).toBeHidden();
});

test('a mistyped address is pointed out, and a corrected mistake disappears', async ({ page }) => {
  await page.goto('/contact');
  const form = page.locator('main form');
  await form.getByRole('button', { name: 'Envoyer le message' }).click();
  await expect(form.getByLabel('E-mail', { exact: true })).toHaveAttribute('aria-invalid', 'true');
  await form.getByLabel('E-mail', { exact: true }).fill('awa@gmial.com');
  await expect(form.getByLabel('E-mail', { exact: true })).toHaveAttribute('aria-invalid', 'false');
  await form.getByLabel('Message', { exact: true }).focus();
  await form.getByRole('button', { name: 'awa@gmail.com' }).click();
  await expect(form.getByLabel('E-mail', { exact: true })).toHaveValue('awa@gmail.com');
  await expect(form.getByRole('button', { name: 'awa@gmail.com' })).toHaveCount(0);
});

test('the names of the rail show when pointed at, never on their own nor after a click', async ({ page, isMobile }) => {
  test.skip(isMobile, 'The rail is for wide screens.');
  await page.goto('/projets');
  const rail = page.locator('nav[data-keynav]');
  const name = rail.locator('a[data-section="methode"] > span');
  // Longer than the few seconds they used to show on a first visit.
  for (let i = 0; i < 6; i++) {
    await expect(name).toHaveCSS('opacity', '0');
    await page.waitForTimeout(500);
  }
  await rail.locator('a[data-section="outils"]').hover();
  await expect(name).toHaveCSS('opacity', '1');
  await rail.locator('a[data-section="outils"]').click();
  await expect(page).toHaveURL(/#outils$/);
  await page.mouse.move(300, 300);
  await expect(name).toHaveCSS('opacity', '0');
  await page.keyboard.press('Tab');
  await rail.locator('a').first().focus();
  await expect(name).toHaveCSS('opacity', '1');
});
