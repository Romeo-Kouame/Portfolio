import { describe, expect, it } from 'vitest';
import { approachAt, approachSteps, beforeAfter, briefOf, domainIndex, hookOf, keyDecision, points } from '@/lib/approach';

describe('approach', () => {
  const approach = { fr: 'Comprendre | J’ai suivi une commande.\n• Vérifier | 121 tests.\nUne ligne sans nom', en: '' };

  it('reads one step per line, named or not', () => {
    expect(approachSteps(approach, 'fr')).toEqual([
      { name: 'Comprendre', text: 'J’ai suivi une commande.' },
      { name: 'Vérifier', text: '121 tests.' },
      { name: '', text: 'Une ligne sans nom' },
    ]);
    expect(approachSteps(undefined, 'fr')).toEqual([]);
  });

  it('finds a step by its place in the method, whatever the language it was written in', () => {
    expect(approachAt(approach, 'fr', 3)).toBe('121 tests.');
    // No English yet: the French line is shown, and still found.
    expect(approachAt(approach, 'en', 0)).toBe('J’ai suivi une commande.');
    expect(approachAt({ fr: '', en: 'Check | 121 tests.' }, 'en', 3)).toBe('121 tests.');
    expect(approachAt(approach, 'fr', 1)).toBe('');
  });

  it('splits the key decision into what was chosen, what was ruled out and why', () => {
    expect(keyDecision({ fr: 'Une vérification humaine plutôt qu’une API de paiement | Pas de frais.\nAutre | x', en: '' }, 'fr')).toEqual({
      chosen: 'Une vérification humaine',
      rejected: 'Une API de paiement',
      why: 'Pas de frais.',
    });
    expect(keyDecision({ fr: '', en: 'Files rather than a REST API | Works offline.' }, 'en')).toEqual({
      chosen: 'Files',
      rejected: 'A REST API',
      why: 'Works offline.',
    });
    expect(keyDecision({ fr: 'Un seul dépôt', en: '' }, 'fr')).toEqual({ chosen: 'Un seul dépôt', rejected: '', why: '' });
    expect(keyDecision(undefined, 'fr')).toBeNull();
  });

  it('needs both sides to compare before and after', () => {
    expect(beforeAfter({ fr: 'Un cahier | Une application', en: '' }, 'fr')).toEqual({ before: 'Un cahier', after: 'Une application' });
    expect(beforeAfter({ fr: 'Un cahier', en: '' }, 'fr')).toBeNull();
  });

  it('turns bullets into a list and leaves prose alone', () => {
    expect(points('En trois points :\n• Un\n• Deux')).toEqual({ intro: 'En trois points :', items: ['Un', 'Deux'] });
    expect(points('Une phrase.')).toEqual({ intro: 'Une phrase.', items: [] });
  });

  it('says only what is known in the three-line summary', () => {
    expect(
      briefOf({ problem: { fr: 'Payer était long. Et risqué.', en: '' }, result: { fr: '121 tests passent. En ligne depuis mai.', en: '' } }, 'fr'),
    ).toEqual({
      problem: 'Payer était long.',
      decision: '',
      result: 'En ligne depuis mai.',
    });
  });

  it('prefers the problem in one line on a card', () => {
    const project = { summary: { fr: 'Une boutique.', en: '' }, hook: { fr: 'Vendre sans compte.', en: '' } };
    expect(hookOf(project, 'fr')).toBe('Vendre sans compte.');
    expect(hookOf({ summary: project.summary }, 'fr')).toBe('Une boutique.');
  });

  it('gives each domain of the list its own shade', () => {
    expect(domainIndex({ sector: { fr: 'Immobilier', en: '' } })).toBe(1);
    expect(domainIndex({ sector: { fr: 'Astronomie', en: '' } })).toBe(-1);
  });
});
