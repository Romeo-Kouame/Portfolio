import { describe, expect, it } from 'vitest';
import { fillGaps, isBlank } from '@/admin/fillGaps';

describe('isBlank', () => {
  it('treats empty strings, lists and pairs as blank, and anything written as not', () => {
    expect(isBlank(undefined)).toBe(true);
    expect(isBlank('  ')).toBe(true);
    expect(isBlank([])).toBe(true);
    expect(isBlank({ fr: '', en: ' ' })).toBe(true);
    expect(isBlank({ fr: 'Texte', en: '' })).toBe(false);
    expect(isBlank(['React'])).toBe(false);
    expect(isBlank(false)).toBe(false);
  });
});

describe('fillGaps', () => {
  const sheet = {
    id: 1,
    projectName: 'AUKAZ',
    featured: true,
    summary: { fr: 'Déjà écrit', en: '' },
    problem: { fr: '', en: '' },
    tags: [],
    imageUrl: '/images/projects/aukaz.jpg',
  };

  it('fills only what is empty and names each field it filled', () => {
    const { entry, filled } = fillGaps(sheet, {
      projectName: 'Autre nom',
      featured: false,
      summary: { fr: 'Nouveau résumé', en: 'New summary' },
      problem: { fr: 'Le problème', en: 'The problem' },
      tags: ['Django', 'React'],
      date: '2026-11',
    });
    expect(entry).toMatchObject({
      id: 1,
      projectName: 'AUKAZ',
      featured: true,
      summary: { fr: 'Déjà écrit', en: '' },
      problem: { fr: 'Le problème', en: 'The problem' },
      tags: ['Django', 'React'],
      date: '2026-11',
    });
    expect(filled).toEqual(['problem', 'tags', 'date']);
  });

  it('keeps an older picture and a code link in place of what the links offer', () => {
    const { entry, filled } = fillGaps(
      { ...sheet, code: 'https://github.com/Romeo-Kouame/aukaz' },
      { images: [{ url: 'https://x.public.blob.vercel-storage.com/a.webp' }], codeNote: { fr: 'Le code reste privé.', en: 'The code stays private.' } },
    );
    expect(entry.images).toBeUndefined();
    expect(entry.codeNote).toBeUndefined();
    expect(filled).toEqual([]);
  });

  it('adds the share image to a sheet that has no picture at all', () => {
    const images = [{ url: 'https://x.public.blob.vercel-storage.com/a.webp' }];
    const { entry, filled } = fillGaps({ id: 2, projectName: 'EDU-CI' }, { images });
    expect(entry.images).toEqual(images);
    expect(filled).toEqual(['images']);
  });
});
