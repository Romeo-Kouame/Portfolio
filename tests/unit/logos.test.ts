import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { lettersOf, partnerSchool, placeMark } from '@/lib/logos';

describe('the logos of the career', () => {
  it('finds the official logo in the name of the place', () => {
    for (const place of ['SAID', 'Mandigo', 'ESATIC, Abidjan', 'EPCT, Bouaké', 'Lycée Moderne G. O. Koné, Katiola']) {
      const { logos } = placeMark(place);
      expect(logos).toHaveLength(1);
      expect(logos[0].alt).toBe('');
      expect(existsSync(`public${logos[0].src}`)).toBe(true);
    }
  });

  it('shows ESTIA beside ESATIC on the Master in Big Data only, and names it', () => {
    const partner = partnerSchool('Master', 'Big Data & Intelligence Artificielle', 'ESATIC, Abidjan');
    expect(placeMark('ESATIC, Abidjan', undefined, partner).logos.map((logo) => logo.alt)).toEqual(['', 'ESTIA']);
    expect(partnerSchool('Licence', 'Développement d’applications', 'ESATIC, Abidjan')).toBe('');
  });

  it('keeps the letters of a place whose logo is unknown', () => {
    expect(placeMark('Hôpital Général de Katiola (EPHR)').logos).toEqual([]);
    expect(lettersOf('EPCT, Bouaké')).toBe('EPCT');
    expect(lettersOf('Hôpital Général de Katiola (EPHR)')).toBe('EPHR');
    expect(lettersOf('Lycée Moderne G. O. Koné, Katiola')).toBe('LMGOK');
    expect(lettersOf('KW Legal et Technologie')).toBe('KW');
    expect(lettersOf('Boutique')).toBe('Bo');
  });

  it('prefers the file chosen in the admin', () => {
    expect(placeMark('SAID', 'https://example.com/logo.png').logos.map((logo) => logo.src)).toEqual(['https://example.com/logo.png']);
  });
});
