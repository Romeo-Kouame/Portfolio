import { describe, expect, it } from 'vitest';
import { domainOf, DOMAINS } from '@/lib/domains';
import { TONES, byRecent, coverImage, isCaseStudy, projectSummary, toneFor } from '@/lib/gallery';
import { projectPoints } from '@/data/projectPoints';
import { cardPoints, toCard } from '@/lib/card';

describe('toneFor', () => {
  it('always gives the same tone to the same sector, whatever the case', () => {
    expect(toneFor('Santé')).toBe(toneFor('santé'));
    expect(TONES).toContain(toneFor('Éducation'));
  });
});

describe('the domain of a project', () => {
  it('says the earlier words with the list', () => {
    expect(domainOf({ sector: { fr: 'Paiement et e-commerce', en: 'Payments' } })).toEqual({ fr: 'Commerce', en: 'Commerce' });
    expect(domainOf({ sector: { fr: 'Sites web' }, domain: { fr: 'Site événementiel' } })).toMatchObject({ fr: 'Événementiel' });
    for (const domain of DOMAINS) expect(domainOf({ sector: domain })).toEqual(domain);
  });
  it('keeps a word of its own, and falls back to the precise one', () => {
    expect(domainOf({ sector: { fr: 'Transport' } })).toEqual({ fr: 'Transport' });
    expect(domainOf({ sector: { fr: '', en: '' }, domain: { fr: 'Logistique' } })).toEqual({ fr: 'Logistique' });
    expect(domainOf({})).toBeUndefined();
  });
});

describe('isCaseStudy', () => {
  const full = { problem: 'p', solution: { fr: 's' }, role: { fr: 'r' }, tags: ['Django'] };
  it('needs the problem, the solution, the role and the technologies', () => {
    expect(isCaseStudy(full)).toBe(true);
    for (const missing of [{ problem: '' }, { solution: { fr: ' ' } }, { role: undefined }, { tags: [] }])
      expect(isCaseStudy({ ...full, ...missing })).toBe(false);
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

describe('toCard', () => {
  const project = {
    slug: 'polo',
    projectName: 'Polo — API',
    date: '2024-05',
    tags: ['Node.js', 'PostgreSQL'],
    projectDesc: { fr: 'Une API de vente. Déployée sur Render.', en: 'A sales API. Deployed on Render.' },
    problem: { fr: 'Long texte du problème.' },
    snippet: 'const a = 1;',
    images: [{ url: '' }, { url: '/a.png', alt: 'Accueil' }, { url: '/b.png' }],
  };

  it('keeps the sentence in the page language and the cover only', () => {
    const card = toCard(project, 'en');
    expect(card.summary).toBe('A sales API.');
    expect(card.images).toEqual([{ url: '/a.png', alt: 'Accueil' }]);
    expect(projectSummary(card, 'en')).toBe('A sales API.');
    expect(coverImage(card, 'en')).toEqual({ url: '/a.png', alt: 'Accueil' });
  });

  it('leaves the case study out', () => {
    const card = toCard(project, 'fr') as Record<string, unknown>;
    expect(card.problem).toBeUndefined();
    expect(card.snippet).toBeUndefined();
    expect(card.projectDesc).toBeUndefined();
    expect(card.tags).toEqual(['Node.js', 'PostgreSQL']);
  });
});

describe('cardPoints', () => {
  it('takes the lines typed first, three at most', () => {
    expect(cardPoints({ slug: 'aukaz', points: { fr: '• Un\nDeux\nTrois\nQuatre' } }, 'fr')).toEqual(['Un', 'Deux', 'Trois']);
  });

  it('knows the published projects in both languages', () => {
    for (const [slug, known] of Object.entries(projectPoints)) {
      expect(cardPoints({ slug }, 'fr')).toHaveLength(3);
      expect(cardPoints({ slug }, 'en')).toHaveLength(3);
      expect(known).toHaveProperty('en');
    }
  });

  it('falls back on short points of the solution, then on the figures, then on nothing', () => {
    const slug = 'nouveau';
    expect(cardPoints({ slug, solution: { fr: 'Une phrase.\n• Court' }, figures: { fr: '12 | tests' } }, 'fr')).toEqual(['Court']);
    expect(cardPoints({ slug, solution: { fr: 'Une phrase.' }, figures: { fr: '12 | tests' } }, 'fr')).toEqual(['12 tests']);
    expect(cardPoints({ slug }, 'fr')).toEqual([]);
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
