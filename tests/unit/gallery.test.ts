import { describe, expect, it } from 'vitest';
import { TONES, byRecent, coverImage, projectSummary, toneFor } from '@/lib/gallery';

describe('toneFor', () => {
  it('always gives the same tone to the same sector, whatever the case', () => {
    expect(toneFor('Santé')).toBe(toneFor('santé'));
    expect(TONES).toContain(toneFor('Éducation'));
  });
});

describe('projectSummary', () => {
  it('prefers the written summary', () => {
    expect(projectSummary({ summary: { fr: 'Ce que ça fait.', en: 'What it does.' }, projectDesc: 'Autre chose.' }, 'en')).toBe('What it does.');
  });

  it('falls back to the first sentence of the description', () => {
    expect(projectSummary({ projectDesc: 'Une plateforme de vidéo. Déployée sur Render.' }, 'fr')).toBe('Une plateforme de vidéo.');
  });

  it('keeps a description without a full stop whole', () => {
    expect(projectSummary({ projectDesc: 'Gestion électronique des documents' }, 'fr')).toBe('Gestion électronique des documents');
  });
});

describe('coverImage', () => {
  it('uses the first screenshot and its alternative text', () => {
    expect(coverImage({ images: [{ url: '/a.png', alt: { fr: 'Accueil', en: 'Home' } }] }, 'en')).toEqual({ url: '/a.png', alt: 'Home' });
  });

  it('falls back to the single image, then to nothing', () => {
    expect(coverImage({ imageUrl: '/b.png' }, 'fr')).toEqual({ url: '/b.png', alt: '' });
    expect(coverImage({}, 'fr')).toBeNull();
  });
});

describe('byRecent', () => {
  it('puts ongoing work first, then newest, and undated projects last', () => {
    const list = [{ date: '2024-05' }, {}, { date: 'Present' }, { date: '2026-11' }];
    expect(byRecent(list).map((project) => project.date)).toEqual(['Present', '2026-11', '2024-05', undefined]);
  });
});
