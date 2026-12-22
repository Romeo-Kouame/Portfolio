import { describe, expect, it } from 'vitest';
import { cleanText, countTests, parseRepo, pickFiles, readHtml, structure, toEntry } from '@/server/draftParts';

describe('GitHub link', () => {
  it('reads the usual ways of writing it', () => {
    for (const raw of [
      'https://github.com/Romeo-Kouame/loyer',
      'github.com/Romeo-Kouame/loyer.git',
      'git@github.com:Romeo-Kouame/loyer.git',
      'Romeo-Kouame/loyer',
      ' https://www.github.com/Romeo-Kouame/loyer/tree/main/src ',
    ]) {
      expect(parseRepo(raw)).toEqual({ owner: 'Romeo-Kouame', repo: 'loyer' });
    }
  });
  it('refuses what is not a repository', () => {
    for (const raw of ['https://gitlab.com/a/b', 'https://github.com/Romeo-Kouame', 'loyer', '../..', 'a/..']) expect(parseRepo(raw)).toBeNull();
  });
});

describe('repository files', () => {
  const paths = [
    'README.md',
    'package.json',
    'ARCHITECTURE.md',
    'CHANGELOG.md',
    'client/package.json',
    'node_modules/react/package.json',
    'docs/plan.md',
    'docs/deep/old.md',
    'src/app.ts',
    'src/app.test.ts',
    'tests/api.ts',
    'tests/fixtures/data.ts',
    'server/test_orders.py',
  ];
  it('reads the manifests near the top and a few written documents, never what tools copied', () => {
    expect(pickFiles(paths)).toEqual(['package.json', 'client/package.json', 'ARCHITECTURE.md', 'docs/plan.md']);
  });
  it('counts the test files', () => {
    expect(countTests(paths)).toBe(3);
  });
  it('sums up the folders', () => {
    const shape = structure(paths);
    expect(shape).toContain('src/ (2)');
    expect(shape).not.toContain('node_modules');
  });
});

describe('web page', () => {
  const html = `<!doctype html><html lang="fr"><head><title>Ignored &amp; old</title>
    <meta property="og:title" content="Misoua &#8211; loyers">
    <meta name="description" content='Vos loyers, sans vous déplacer'>
    <meta property="og:image" content="/partage.jpg">
    <style>body{}</style><script>var secret = 1;</script></head>
    <body><h1>Vos loyers</h1><p>Un reçu&nbsp;à chaque fois</p><!-- note --></body></html>`;
  it('takes the title, description, share picture and visible text', () => {
    const page = readHtml(html, 'https://misoua.vercel.app/welcome');
    expect(page.title).toBe('Misoua – loyers');
    expect(page.description).toBe('Vos loyers, sans vous déplacer');
    expect(page.image).toBe('https://misoua.vercel.app/partage.jpg');
    expect(page.lang).toBe('fr');
    expect(page.text).toBe('Vos loyers\nUn reçu à chaque fois');
  });
});

describe('the drafted entry', () => {
  const known = {
    site: 'https://misoua.vercel.app/',
    repos: [
      { url: 'https://github.com/a/api', name: 'api', private: true, homepage: '', lastCommit: '2026-12-20T10:00:00Z' },
      { url: 'https://github.com/a/web', name: 'web', private: true, homepage: '', lastCommit: '2026-11-02T10:00:00Z' },
    ],
  };

  it('keeps what was written, reads the rest, and marks all of it to check', () => {
    const { entry, review, missing } = toEntry(
      {
        projectName: 'Misoua — Gestion des loyers',
        summary: { fr: "**Les propriétaires** suivent l'argent", en: 'Landlords follow\nthe money' },
        stackWhy: { fr: '- Express | Une API\n\n- PostgreSQL | La base', en: 'Express | An API' },
        problem: { fr: '', en: '' },
        flow: { fr: 'Un\nDeux', en: 'One\nTwo' },
        flowTitle: { fr: '', en: '' },
        tags: ['TypeScript', 'typescript', ' React '],
        status: 'in-progress',
        missing: ['Le rôle exact'],
      },
      known,
    );
    expect(entry.summary).toEqual({ fr: 'Les propriétaires suivent l’argent', en: 'Landlords follow the money' });
    expect(entry.stackWhy).toEqual({ fr: 'Express | Une API\nPostgreSQL | La base', en: 'Express | An API' });
    expect(entry.tags).toEqual(['TypeScript', 'React']);
    expect(entry.date).toBe('2026-12');
    expect(entry.demo).toBe('https://misoua.vercel.app/');
    expect(entry.codeNote).toEqual({ fr: 'Le code reste privé.', en: 'The code stays private.' });
    expect(entry.code).toBeUndefined();
    // Nothing for an empty text, nor for a diagram without its title.
    expect(entry).not.toHaveProperty('problem');
    expect(entry).not.toHaveProperty('flow');
    expect(entry.featured).toBe(false);
    expect(review).toEqual(['projectName', 'summary', 'stackWhy', 'tags', 'status', 'date', 'demo', 'codeNote']);
    expect(missing).toEqual(['Le rôle exact']);
  });

  it('links the code of a single public repository, and refuses an unknown status', () => {
    const { entry } = toEntry({ status: 'finished' }, { site: '', repos: [{ ...known.repos[0], private: false, homepage: 'https://api.example.com' }] });
    expect(entry.code).toBe('https://github.com/a/api');
    expect(entry.demo).toBe('https://api.example.com');
    expect(entry.projectName).toBe('api');
    expect(entry).not.toHaveProperty('status');
  });

  it('cleans text the way the admin fields hold it', () => {
    expect(cleanText(42)).toBe('');
    expect(cleanText("l'API   `Express`", { french: true })).toBe('l’API Express');
  });
});
