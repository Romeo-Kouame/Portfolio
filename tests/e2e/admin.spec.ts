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
  phone: '',
  topic: 'role',
  message: 'Bonjour, un poste à pourvoir.',
  lang: 'fr',
  mailed: false,
  read: false,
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
    '/api/visit': { visitCount: 12, cvCount: 3 },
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

const openProjects = async (page: Page) => {
  await page.getByRole('button', { name: 'Projets', exact: true }).click();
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
  await page.getByRole('button', { name: 'Stack technique' }).click();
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
  const open = (name: string) => page.getByRole('navigation', { name: 'Sections' }).getByRole('button', { name }).click();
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
  await open('Fichiers');
  await expect(page.getByRole('link', { name: 'cv.pdf' })).toBeVisible();
  await check();
  await open('Sécurité');
  await expect(page.getByText('Connexion', { exact: true })).toBeVisible();
  await check();
  await openProjects(page);
  await check();
});
