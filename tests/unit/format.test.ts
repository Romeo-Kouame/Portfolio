import { describe, expect, it } from 'vitest';
import { formatMonth, formatPeriod, parseFigures, parseLines, parseStack, readingMinutes, sentences, tellingSentence, truncate } from '@/lib/format';

describe('formatMonth', () => {
  it('writes a month in each language', () => {
    expect(formatMonth('2026-11', 'fr', 'Aujourd’hui')).toBe('nov. 2026');
    expect(formatMonth('2026-11', 'en', 'Today')).toBe('Nov 2026');
  });

  it('keeps "Present" and free text readable', () => {
    expect(formatMonth('Present', 'fr', 'Aujourd’hui')).toBe('Aujourd’hui');
    expect(formatMonth('2024', 'fr', '')).toBe('2024');
    expect(formatMonth(undefined, 'fr', '')).toBe('');
  });

  it('joins a period, once when both ends are the same', () => {
    expect(formatPeriod('2025-06', '2025-09', 'fr', '')).toBe('juin 2025 – sept. 2025');
    expect(formatPeriod('2025-06', '2025-06', 'fr', '')).toBe('juin 2025');
  });
});

describe('parsers', () => {
  it('reads "value | label" figures and skips incomplete lines', () => {
    expect(parseFigures({ fr: '138 | tests\nincomplet\n3 jours | pour livrer' }, 'fr')).toEqual([
      { value: '138', label: 'tests' },
      { value: '3 jours', label: 'pour livrer' },
    ]);
  });

  it('reads the stack with or without a reason', () => {
    expect(parseStack({ fr: 'Django | Une API par apps\nPostgreSQL' }, 'fr')).toEqual([
      { name: 'Django', why: 'Une API par apps' },
      { name: 'PostgreSQL', why: '' },
    ]);
  });

  it('reads one step per line', () => {
    expect(parseLines('a\n\n b \n', 'en')).toEqual(['a', 'b']);
  });
});

describe('reading helpers', () => {
  it('counts at least one minute', () => {
    expect(readingMinutes(['un deux trois'])).toBe(1);
    expect(readingMinutes([Array(1000).fill('mot').join(' ')])).toBe(5);
  });

  it('cuts descriptions on a word, with an ellipsis', () => {
    const text = 'Une phrase assez longue pour devoir être coupée proprement sur un mot entier.';
    const cut = truncate(text, 40);
    expect(cut.length).toBeLessThanOrEqual(40);
    expect(cut.endsWith('…')).toBe(true);
    expect(truncate('Court.', 40)).toBe('Court.');
  });
});

describe('tellingSentence', () => {
  it('skips counts of tests or lines of code', () => {
    expect(tellingSentence('138 tests au vert, environ 6 300 lignes écrites. Prêt pour la production : HTTPS forcé.')).toBe(
      'Prêt pour la production : HTTPS forcé.',
    );
  });

  it('keeps numbers that are not build statistics, and falls back to the first sentence', () => {
    expect(tellingSentence('Livré en 2.5 semaines. Puis suivi.')).toBe('Livré en 2.5 semaines.');
    expect(tellingSentence('120 tests.')).toBe('120 tests.');
    expect(tellingSentence('')).toBe('');
  });

  it('splits sentences without breaking decimals', () => {
    expect(sentences('Version 1.2 livrée. Ensuite ?  Oui!')).toEqual(['Version 1.2 livrée.', 'Ensuite ?', 'Oui!']);
  });
});
