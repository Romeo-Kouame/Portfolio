import { describe, expect, it } from 'vitest';
import { localePath, pick, publicPath, shownLang, switchLangPath } from '@/lib/i18n';

describe('addresses', () => {
  it('keeps French at the root and English under /en', () => {
    expect(localePath('fr', '/projets')).toBe('/projets');
    expect(localePath('en', '/projets')).toBe('/en/projets');
    expect(localePath('en', '/')).toBe('/en');
  });

  it('reads the French pages, built under /fr, at the address the browser shows', () => {
    expect(publicPath('/fr')).toBe('/');
    expect(publicPath('/fr/projets/polo')).toBe('/projets/polo');
    expect(publicPath('/en/projets')).toBe('/en/projets');
    expect(publicPath('/fresque')).toBe('/fresque');
  });

  it('switches language on the same page', () => {
    expect(switchLangPath('/projets/polo', 'en')).toBe('/en/projets/polo');
    expect(switchLangPath('/en/projets/polo', 'fr')).toBe('/projets/polo');
    expect(switchLangPath('/en', 'fr')).toBe('/');
  });
});

describe('bilingual values', () => {
  it('falls back to the other language', () => {
    expect(pick({ fr: 'Bonjour' }, 'en')).toBe('Bonjour');
    expect(pick({ en: 'Hello' }, 'fr')).toBe('Hello');
  });

  it('adds the narrow no-break space of French typography', () => {
    expect(pick('Contact : moi', 'fr')).toBe('Contact : moi');
    expect(pick('Contact : me', 'en')).toBe('Contact : me');
  });

  it('says when the text shown is in the other language', () => {
    expect(shownLang({ fr: 'Bonjour' }, 'en')).toBe('fr');
    expect(shownLang({ fr: 'Bonjour', en: 'Hello' }, 'en')).toBeUndefined();
    expect(shownLang('texte', 'en')).toBeUndefined();
  });
});
