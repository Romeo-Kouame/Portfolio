import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

// The back-office against a pretend API: nothing here touches a database.
const PROJECTS = [
  { id: 1, projectName: 'Alpha — Une API', summary: { fr: 'Résumé alpha', en: '' }, tags: ['Django'], images: [{ url: '/images/projects/aukaz.jpg' }] },
  { id: 2, projectName: 'Beta', summary: { fr: 'Résumé bêta', en: 'Beta summary' }, tags: ['React'] },
];
const MESSAGE = {
  id: 7,
  name: 'Awa Test',
  email: 'awa@example.com',
  phone: '07 00 00 00 00',
  topic: 'role',
  message: 'Bonjour, un poste à pourvoir.',
  lang: 'fr',
  mailed: false,
  read: false,
  replied: false,
  at: '2026-12-01T10:00:00.000Z',
};

interface Saved {
  data: { projectName: string }[];
  base: string;
}

async function openAdmin(page: Page, { conflict = false } = {}) {
  const saved: Saved[] = [];
  const answers: Record<string, unknown> = {
    '/api/auth/me': { authenticated: true, twoFactor: false },
    '/api/content': { data: { projects: PROJECTS }, versions: { projects: 'v1' } },
    '/api/visit': { visitCount: 12, cvCount: 3, days: { [new Date().toISOString().slice(0, 10)]: 5 }, projects: { beta: 4, alpha: 1 } },
    '/api/messages': { messages: [MESSAGE] },
    '/api/journal': { journal: [{ id: 1, event: 'login', detail: '', at: '2026-12-01T09:00:00.000Z' }] },
    '/api/upload': {
      files: [{ url: 'https://x.public.blob.vercel-storage.com/cv.pdf', name: 'cv.pdf', size: 90_000, at: '2026-12-01T09:00:00.000Z', used: false }],
    },
    '/api/content/projects/history': { history: [{ id: 4, savedAt: '2026-11-30T09:00:00.000Z' }] },
  };
  await page.route('**/api/**', async (route) => {
    const url = new URL(route.request().url());
    if (route.request().method() === 'PUT') {
      if (conflict) return route.fulfill({ status: 409, json: { error: 'Cette section a été modifiée dans un autre onglet.' } });
      saved.push(route.request().postDataJSON() as Saved);
      return route.fulfill({ json: { ok: true, version: `v${saved.length + 1}` } });
    }
    if (url.searchParams.get('id') === '4') {
      return route.fulfill({ json: { data: [{ ...PROJECTS[0], summary: { fr: 'Ancien résumé', en: '' } }, PROJECTS[1]] } });
    }
    return route.fulfill({ json: answers[url.pathname] || { ok: true } });
  });
  await page.goto('/admin');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  return saved;
}

/** Opens a screen the way the layout offers it: the side menu on a computer, the tabs on a phone. */
async function go(page: Page, name: string) {
  const starts = new RegExp(`^${name}`);
  // Wait for the back-office to be drawn (after a reload too) before telling the layouts apart.
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  const tabs = page.getByRole('navigation', { name: 'Onglets' });
  if (await tabs.isVisible()) {
    const tab = name === 'Messages' ? 'Messages' : ['Fichiers', 'Sécurité'].includes(name) ? 'Plus' : 'Contenu';
    await tabs.getByRole('button', { name: new RegExp(`^${tab}`) }).click();
    if (name !== 'Messages') await page.getByRole('main').getByRole('button', { name: starts }).click();
    return;
  }
  // A computer: the side menu, whose themes stay folded until opened.
  // What concerns the account sits in the menu under the photo.
  if (name === 'Sécurité') {
    await page.getByRole('button', { name: 'Mon compte' }).click();
    await page.locator('#admin-account').getByRole('button', { name: starts }).click();
    return;
  }
  const side = page.getByRole('complementary');
  const item = side.getByRole('button', { name: starts });
  if (!(await item.isVisible())) {
    for (const group of await side.locator('details').all()) {
      if (!(await group.evaluate((el) => (el as HTMLDetailsElement).open))) await group.locator('summary').click();
    }
  }
  await item.click();
}

const openProjects = async (page: Page) => {
  await go(page, 'Projets');
  await expect(page.getByRole('heading', { level: 2, name: 'Projets', exact: true })).toBeVisible();
};
const summary = (page: Page) => page.locator('.admin-field', { hasText: 'Ce que ça fait' }).getByLabel('FR');

test('publishing sends the version it started from, and the list keeps the result', async ({ page }) => {
  const saved = await openAdmin(page);
  await openProjects(page);
  await expect(page.getByText(/Anglais manquant : .*Ce que ça fait/)).toBeVisible();
  await expect(page.getByText('1 image(s) sans description')).toBeVisible();

  await page.getByRole('button', { name: 'Modifier' }).first().click();
  await summary(page).fill('Nouveau résumé');
  await page.getByRole('button', { name: 'Publier' }).click();
  await expect(page.getByRole('button', { name: 'Publier' })).toHaveCount(0);
  expect(saved[0].base).toBe('v1');

  await page.getByRole('button', { name: 'Dupliquer' }).first().click();
  await page.getByRole('button', { name: 'Ajouter et publier' }).click();
  await expect(page.getByText('Alpha (copie)').first()).toBeVisible();
  expect(saved[1].base).toBe('v2');
  expect(saved[1].data).toHaveLength(3);

  // Leaving and coming back shows what was published.
  await go(page, 'Stack technique');
  await openProjects(page);
  await expect(page.getByText('Alpha (copie)').first()).toBeVisible();
});

test('unpublished work survives a reload', async ({ page }) => {
  await openAdmin(page);
  await openProjects(page);
  await page.getByRole('button', { name: 'Modifier' }).first().click();
  await summary(page).fill('Travail en cours');
  await expect(page.getByText('Modifications non publiées')).toBeVisible();
  await page.waitForFunction(() => localStorage.getItem('admin-draft:projects')?.includes('Travail en cours'));
  page.on('dialog', (dialog) => dialog.accept());
  await page.reload();
  await openProjects(page);
  await page.getByRole('button', { name: 'Reprendre' }).click();
  await expect(summary(page)).toHaveValue('Travail en cours');
});

test('a save made from another tab is refused, not overwritten', async ({ page }) => {
  await openAdmin(page, { conflict: true });
  await openProjects(page);
  await page.getByRole('button', { name: 'Modifier' }).first().click();
  await summary(page).fill('Trop tard');
  await page.getByRole('button', { name: 'Publier' }).click();
  await expect(page.getByText(/modifiée dans un autre onglet/)).toBeVisible();
  await expect(summary(page)).toHaveValue('Trop tard');
});

test('an earlier version shows what it would change', async ({ page }) => {
  await openAdmin(page);
  await openProjects(page);
  await page.getByRole('button', { name: 'Historique des versions' }).click();
  await page.getByRole('button', { name: 'Comparer' }).click();
  await expect(page.locator('.admin-changes ins')).toHaveText('FR : Ancien résumé');
});

test('messages, files and journal open, and are accessible', async ({ page }) => {
  await openAdmin(page);
  const open = (name: string) => go(page, name);
  const check = async () => {
    const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
    expect(results.violations.map((v) => `${v.id} : ${v.nodes[0]?.target.join(' ')}`)).toEqual([]);
  };
  await open('Messages');
  await expect(page.getByText('Bonjour, un poste à pourvoir.')).toBeVisible();
  await expect(page.getByText('L’e-mail d’alerte n’est pas parti')).toBeVisible();
  await check();
  await page.getByRole('button', { name: 'Marquer comme lu' }).click();
  await expect(page.getByRole('button', { name: 'Marquer comme non lu' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Répondre sur WhatsApp' })).toHaveAttribute('href', /^https:\/\/wa\.me\/2250700000000\?text=Bonjour%20Awa/);
  await page.getByRole('button', { name: 'Marquer comme répondu' }).click();
  await page.getByRole('checkbox', { name: 'Sans réponse' }).check();
  await expect(page.getByText('Bonjour, un poste à pourvoir.')).toBeHidden();
  await open('Fichiers');
  await expect(page.getByRole('link', { name: 'cv.pdf' })).toBeVisible();
  await check();
  await open('Sécurité');
  await expect(page.getByText('Connexion', { exact: true })).toBeVisible();
  await check();
  await openProjects(page);
  await check();
});

test('on a phone, the tabs reach every screen and back goes up one level', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'The tabs are the phone layout.');
  await openAdmin(page);
  const tabs = page.getByRole('navigation', { name: 'Onglets' });
  await expect(tabs.getByRole('button', { name: /^Accueil/ })).toHaveAttribute('aria-current', 'page');
  await expect(page.getByRole('main').getByRole('button', { name: /1 non lu/ })).toBeVisible();

  await openProjects(page);
  await page.getByRole('button', { name: 'Modifier' }).first().click();
  await expect(tabs).toBeHidden();
  await expect(page.getByRole('button', { name: 'Publier' })).toBeInViewport();

  // One language at a time.
  const field = page.locator('.admin-field', { hasText: 'Ce que ça fait' });
  await expect(field.getByLabel('FR')).toBeVisible();
  await expect(field.getByLabel('EN')).toBeHidden();
  await page
    .getByRole('group', { name: 'Langue des champs' })
    .getByRole('button', { name: /^Anglais/ })
    .click();
  await expect(field.getByLabel('EN')).toBeVisible();
  await expect(field.getByLabel('FR')).toBeHidden();

  // The header's back button closes the entry, then climbs to « Contenu ».
  const header = page.getByRole('banner');
  await header.getByRole('button', { name: 'Projets' }).click();
  await expect(page.getByRole('button', { name: 'Modifier' }).first()).toBeVisible();
  await expect(tabs).toBeVisible();
  await header.getByRole('button', { name: 'Contenu' }).click();
  await expect(page.getByRole('heading', { level: 2, name: 'Contenu' })).toBeVisible();

  // The phone's own back gesture walks the same way.
  await tabs.getByRole('button', { name: /^Plus/ }).click();
  await page
    .getByRole('main')
    .getByRole('button', { name: /^Fichiers/ })
    .click();
  await expect(page.getByRole('link', { name: 'cv.pdf' })).toBeVisible();
  await page.goBack();
  await expect(page.getByRole('heading', { level: 2, name: 'Plus' })).toBeVisible();
});

test('a project can be started from the home screen', async ({ page }) => {
  await openAdmin(page);
  await page.getByRole('button', { name: 'Ajouter un projet' }).click();
  await expect(page.getByRole('heading', { level: 2, name: /Nouvelle entrée/ })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Ajouter et publier' })).toBeVisible();
  await expect(page.getByText('0 sur 11')).toBeVisible();
});

test('the home shows the visits day by day, and the search opens a project', async ({ page, isMobile }) => {
  test.skip(isMobile, 'The search sits in the top bar of a computer.');
  await openAdmin(page);
  await expect(page.getByRole('list', { name: /^Visites, par jour/ })).toBeVisible();
  const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
  expect(results.violations.map((v) => `${v.id} : ${v.nodes[0]?.target.join(' ')}`)).toEqual([]);

  await page.getByRole('button', { name: 'Voir les chiffres' }).click();
  await expect(page.getByRole('cell', { name: '5', exact: true })).toBeVisible();

  await page.getByRole('combobox', { name: 'Rechercher une section ou un projet' }).fill('beta');
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { level: 2, name: 'Beta' })).toBeVisible();
  await expect(page.getByRole('complementary').getByRole('button', { name: 'Projets' })).toHaveAttribute('aria-current', 'page');
});

test('a sheet prepared from links opens unpublished, with its written fields to check', async ({ page }) => {
  const saved = await openAdmin(page);
  let asked: unknown = null;
  await page.route('**/api/project-draft', (route) => {
    asked = route.request().postDataJSON();
    return route.fulfill({
      json: {
        entry: { projectName: 'Gamma — Une appli', summary: { fr: 'Résumé gamma', en: 'Gamma summary' }, tags: ['Vue'], featured: false },
        review: ['projectName', 'summary', 'tags'],
        notes: ['Le rôle exact'],
      },
    });
  });
  await openProjects(page);
  await page.getByRole('button', { name: 'Préparer à partir de liens' }).click();
  await page.getByLabel('Lien(s) GitHub').fill('https://github.com/Romeo-Kouame/gamma\nRomeo-Kouame/gamma-web');
  await page.getByLabel('Lien du site').fill('https://gamma.example.com');
  await page.getByRole('button', { name: 'Préparer la fiche' }).click();

  await expect(page.getByText('Fiche préparée à partir de tes liens.')).toBeVisible();
  expect(asked).toEqual({ repos: ['https://github.com/Romeo-Kouame/gamma', 'Romeo-Kouame/gamma-web'], site: 'https://gamma.example.com', context: '' });
  await expect(page.getByText('Le rôle exact')).toBeVisible();
  await expect(summary(page)).toHaveValue('Résumé gamma');
  const marked = page.locator('[data-field="summary"] .admin-review');
  await expect(marked).toHaveText('à vérifier');
  await summary(page).fill('Résumé corrigé');
  await expect(marked).toHaveCount(0);
  expect(saved).toHaveLength(0);

  await page.getByRole('button', { name: 'Ajouter et publier' }).click();
  await expect.poll(() => saved.length).toBe(1);
  expect(saved[0].data.at(-1)).toMatchObject({ id: 3, projectName: 'Gamma — Une appli', summary: { fr: 'Résumé corrigé', en: 'Gamma summary' } });
});

test('the preview saves a draft first, then opens the page, and offers a link when the tab is refused', async ({ page }) => {
  const saved = await openAdmin(page);
  await openProjects(page);
  await expect(page.locator('.admin-add-row')).toBeVisible();
  await page.getByRole('button', { name: 'Modifier' }).first().click();

  const [tab] = await Promise.all([page.waitForEvent('popup'), page.getByRole('button', { name: 'Prévisualiser' }).click()]);
  // Opened at its real address, not as a blank tab filled in afterwards.
  await expect.poll(() => tab.url()).toContain('/api/preview?path=%2Fprojets%2Falpha');
  expect(saved).toHaveLength(1);
  await expect(page.getByRole('link', { name: 'Rien ne s’affiche ? L’ouvrir ici' })).toHaveAttribute('href', /\/api\/preview\?path=%2Fprojets%2Falpha/);
  await tab.close();

  await page.evaluate(() => {
    window.open = () => null;
  });
  await page.getByRole('button', { name: 'Prévisualiser' }).click();
  await expect(page.getByText('Ton navigateur a bloqué le nouvel onglet.')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Ouvrir l’aperçu' })).toHaveAttribute('href', /\/api\/preview\?path=/);
});

test('an existing sheet is completed from links: only its empty fields, to check, unpublished', async ({ page }) => {
  const saved = await openAdmin(page);
  let asked: unknown = null;
  await page.route('**/api/project-draft', (route) => {
    asked = route.request().postDataJSON();
    return route.fulfill({
      json: {
        entry: {
          projectName: 'Autre nom',
          summary: { fr: 'Résumé écrit par Gemini', en: 'Summary by Gemini' },
          problem: { fr: 'Le problème trouvé', en: 'The problem found' },
        },
        review: ['projectName', 'summary', 'problem'],
        notes: [],
      },
    });
  });
  await openProjects(page);
  await page.getByRole('button', { name: 'Modifier' }).nth(1).click();
  await page.getByRole('button', { name: 'Compléter à partir de liens' }).click();
  await page.getByLabel('Lien(s) GitHub').fill('Romeo-Kouame/beta');
  await page.getByRole('button', { name: 'Compléter la fiche' }).click();

  await expect(page.getByText('Rubriques vides complétées à partir de tes liens.')).toBeVisible();
  expect(asked).toMatchObject({ repos: ['Romeo-Kouame/beta'] });
  // What was already written stays; only the empty problem is filled, and marked.
  await expect(summary(page)).toHaveValue('Résumé bêta');
  await expect(page.locator('[data-field="summary"] .admin-review')).toHaveCount(0);
  await expect(page.locator('[data-field="problem"] .admin-review')).toHaveText('à vérifier');
  expect(saved).toHaveLength(0);

  await page.getByRole('button', { name: 'Publier', exact: true }).click();
  await expect.poll(() => saved.length).toBe(1);
  expect(saved[0].data[1]).toMatchObject({ id: 2, projectName: 'Beta', summary: { fr: 'Résumé bêta' }, problem: { fr: 'Le problème trouvé' } });
});

test('a sheet file opens unpublished, updates the project of that name, and a wrong file is refused', async ({ page }) => {
  const saved = await openAdmin(page);
  await openProjects(page);
  const pickSheet = (text: string) =>
    page.getByLabel('Fichiers des fiches projets').setInputFiles({ name: 'FICHE-PROJET.md', mimeType: 'text/markdown', buffer: Buffer.from(text) });

  await pickSheet('bonjour');
  await expect(page.getByRole('alert').filter({ hasText: 'Nom du projet introuvable' })).toBeVisible();

  await pickSheet('# Gamma\n- Ce que ça fait : Résumé gamma\n## Ma démarche\n- Comprendre\n- Construire\n## Contraintes\n[À compléter]');
  await expect(page.getByText('Fiche importée.')).toBeVisible();
  await expect(page.getByText('À compléter dans la fiche : Contraintes.')).toBeVisible();
  await expect(summary(page)).toHaveValue('Résumé gamma');
  await expect(page.locator('[data-field="approach"] .admin-review')).toHaveText('à vérifier');
  expect(saved).toHaveLength(0);
  await page.getByRole('button', { name: 'Ajouter et publier' }).click();
  await expect.poll(() => saved.length).toBe(1);
  expect(saved[0].data.at(-1)).toMatchObject({ id: 3, projectName: 'Gamma', approach: { fr: 'Comprendre\nConstruire' } });

  await pickSheet('# Beta\n- Ce que ça fait : Bêta corrigé');
  await expect(page.getByText('Projet mis à jour avec ta fiche')).toBeVisible();
  await page.getByRole('button', { name: 'Publier', exact: true }).click();
  await expect.poll(() => saved.length).toBe(2);
  expect(saved[1].data).toHaveLength(3);
  expect(saved[1].data[1]).toMatchObject({ id: 2, summary: { fr: 'Bêta corrigé', en: 'Beta summary' }, tags: ['React'] });
});

test('several sheets are read at once and published together', async ({ page }) => {
  const saved = await openAdmin(page);
  await openProjects(page);
  const file = (name: string, text: string) => ({ name, mimeType: 'text/markdown', buffer: Buffer.from(text) });
  await page
    .getByLabel('Fichiers des fiches projets')
    .setInputFiles([
      file('beta.md', '# Beta\n- Ce que ça fait : Bêta corrigé\n- Mon rôle : [À compléter]'),
      file('gamma.md', '# Gamma\n- Le problème en une phrase : Compter sans se tromper.'),
      file('notes.md', 'bonjour'),
    ]);
  await expect(page.getByText('3 fiches lues.')).toBeVisible();
  await expect(page.getByText('Beta : 1 rubrique mise à jour')).toBeVisible();
  await expect(page.getByText('À compléter dans la fiche : Mon rôle.')).toBeVisible();
  await expect(page.getByText('Gamma : nouveau projet')).toBeVisible();
  await expect(page.getByText('notes.md : fiche ignorée')).toBeVisible();
  expect(saved).toHaveLength(0);

  await page.getByRole('button', { name: 'Publier les 2 fiches' }).click();
  await expect.poll(() => saved.length).toBe(1);
  expect(saved[0].data).toHaveLength(3);
  expect(saved[0].data[1]).toMatchObject({ id: 2, summary: { fr: 'Bêta corrigé' } });
  expect(saved[0].data[2]).toMatchObject({ id: 3, projectName: 'Gamma', hook: { fr: 'Compter sans se tromper.' } });
  await expect(page.getByText('3 fiches lues.')).toHaveCount(0);
});

test('the form shows the card of the project and says when its sentence is too long', async ({ page }) => {
  await openAdmin(page);
  await openProjects(page);
  await page.getByRole('button', { name: 'Modifier' }).first().click();
  const hook = page.locator('[data-field="hook"] input, [data-field="hook"] textarea').first();
  await hook.fill('Une phrase courte.');
  const card = page.locator('.admin-tile-preview--stage');
  await expect(card.getByText('Une phrase courte.')).toBeVisible();
  await hook.fill('Une phrase beaucoup trop longue '.repeat(4));
  await expect(page.getByText(/La phrase de la carte fait \d+ signes/)).toBeVisible();
});

test('the home says which projects are opened most', async ({ page }) => {
  await openAdmin(page);
  await expect(page.getByRole('region', { name: 'Projets les plus ouverts' }).getByRole('listitem')).toHaveText(['Beta4', 'Alpha1']);
});

test('the home opens the projects on the form that prepares a sheet from links', async ({ page }) => {
  await openAdmin(page);
  await page.getByRole('button', { name: 'Préparer à partir de liens' }).click();
  await expect(page.getByRole('heading', { level: 3, name: 'Préparer une fiche à partir de liens' })).toBeVisible();
  await expect(page.getByLabel('Lien(s) GitHub')).toBeVisible();
});
