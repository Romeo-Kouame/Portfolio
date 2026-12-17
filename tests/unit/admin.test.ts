import { describe, expect, it } from 'vitest';
import { compareVersions, linksOf, missingAlt, missingEnglish } from '@/admin/checks';
import { fit } from '@/admin/prepareImage';
import type { FieldConfig } from '@/admin/types';

const fields: FieldConfig[] = [
  { key: 'projectName', label: 'Nom', type: 'text' },
  { key: 'summary', label: 'Résumé : en une phrase', type: 'bilingual-text' },
  { key: 'images', label: 'Captures', type: 'gallery' },
];
const name = (item: Record<string, unknown>) => String(item.projectName);

describe('what is missing', () => {
  it('names the fields written in French only', () => {
    expect(missingEnglish(fields, { summary: { fr: 'Bonjour', en: ' ' } })).toEqual(['Résumé']);
    expect(missingEnglish(fields, { summary: 'ancien texte' })).toEqual(['Résumé']);
    expect(missingEnglish(fields, { summary: { fr: 'Bonjour', en: 'Hello' } })).toEqual([]);
    expect(missingEnglish(fields, { summary: { fr: '', en: '' } })).toEqual([]);
  });

  it('counts the pictures without a description', () => {
    expect(missingAlt(fields, { images: [{ url: '/a.jpg' }, { url: '/b.jpg', alt: { fr: 'Une page' } }] })).toBe(1);
    expect(missingAlt(fields, {})).toBe(0);
  });
});

describe('links to check', () => {
  it('adds the protocol, drops local addresses and repeats', () => {
    const entries = [
      { demo: 'exemple.com', code: 'https://github.com/a' },
      { demo: 'https://exemple.com', video: '/films/a.mp4' },
    ];
    expect(linksOf(entries)).toEqual(['https://exemple.com', 'https://github.com/a']);
  });
});

describe('comparison with an earlier version', () => {
  it('says which field of which entry would change', () => {
    const now = [{ id: 1, projectName: 'Polo', summary: { fr: 'Neuf', en: '' } }];
    const then = [{ id: 1, projectName: 'Polo', summary: { fr: 'Vieux', en: '' } }];
    expect(compareVersions(now, then, fields, name)).toEqual([{ where: 'Polo › Résumé', before: 'FR : Neuf', after: 'FR : Vieux' }]);
  });

  it('reports entries that would come back or go, and a new order', () => {
    const a = { id: 1, projectName: 'A' };
    const b = { id: 2, projectName: 'B' };
    const c = { id: 3, projectName: 'C' };
    expect(compareVersions([a, c], [a, b], fields, name).map((change) => [change.where, change.after])).toEqual([
      ['B', 'revient'],
      ['C', '(retiré)'],
    ]);
    expect(compareVersions([a, b], [b, a], fields, name).map((change) => change.where)).toEqual(['Ordre de la liste']);
  });

  it('ignores the difference between a missing and an empty field', () => {
    expect(compareVersions({ projectName: 'A' }, { projectName: 'A', summary: { fr: '', en: '' } }, fields, name)).toEqual([]);
  });
});

describe('picture sizes', () => {
  it('shrinks the longest side and never enlarges', () => {
    expect(fit(4000, 2000, 2000)).toEqual({ width: 2000, height: 1000 });
    expect(fit(800, 600, 2000)).toEqual({ width: 800, height: 600 });
  });
});
