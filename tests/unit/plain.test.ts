import { describe, expect, it } from 'vitest';
import { methodFacts, plainTexts } from '@/data/plainTexts';
import { briefOf, namedPoint, points } from '@/lib/approach';
import { plainProject, textMark } from '@/lib/plain';
import type { Localized } from '@/lib/types';

const text = (value: Localized, lang: 'fr' | 'en') => (typeof value === 'string' ? value : value[lang] || '');

describe('plain texts of the projects', () => {
  it('leaves a text edited since then as it is', () => {
    const edited = { id: 1, projectName: 'Tamis', slug: 'tamis', solution: { fr: 'Un nouveau texte.', en: '' }, result: { fr: 'Fini.', en: '' } };
    expect(plainProject(edited)).toMatchObject({ solution: edited.solution, result: edited.result, outcome: undefined, detail: undefined });
  });

  it('marks a text by its words, whatever its spaces', () => {
    expect(textMark({ fr: 'Un  texte\n', en: '' })).toBe(textMark({ fr: 'Un texte', en: '' }));
    expect(textMark({ fr: 'Un texte', en: '' })).not.toBe(textMark({ fr: 'Un autre texte', en: '' }));
  });

  it('turns round a name that says nothing and keeps the address', () => {
    const church = { id: 9, projectName: 'Site Institutionnel — Mission Les Amis du Christ', slug: 'site-institutionnel' };
    expect(plainProject(church)).toMatchObject({ projectName: 'Mission Les Amis du Christ — Site institutionnel', slug: 'site-institutionnel' });
  });

  it('writes every solution as four named points, in both languages, and never cuts a sentence', () => {
    for (const [slug, plain] of Object.entries(plainTexts))
      for (const lang of ['fr', 'en'] as const) {
        const { intro, items } = points(text(plain.solution!.text, lang));
        expect(intro, slug).toBe('');
        expect(items, slug).toHaveLength(4);
        for (const item of items) expect(namedPoint(item).name, item).not.toBe('');
        if (plain.outcome) expect(text(plain.outcome.text, lang).length, slug).toBeLessThanOrEqual(110);
        expect(JSON.stringify(plain)).not.toContain('…');
      }
    expect(methodFacts).toHaveLength(5);
    expect(new Set(methodFacts.map((fact) => fact.slug)).size).toBe(5);
  });

  it('names a point only when it opens on a short word', () => {
    expect(namedPoint('Prix : comparé aux annonces : bonne affaire')).toEqual({ name: 'Prix', text: 'comparé aux annonces : bonne affaire' });
    expect(namedPoint('Un point sans nom.')).toEqual({ name: '', text: 'Un point sans nom.' });
  });

  it('gives the summary the result in one line', () => {
    expect(briefOf({ outcome: { fr: 'Livré en 3 jours.', en: '' }, result: { fr: 'Un long texte.', en: '' } }, 'fr').result).toBe('Livré en 3 jours.');
  });
});
