import type { Lang, Localized } from './types';

export const LANGS: readonly Lang[] = ['fr', 'en'];
export const DEFAULT_LANG: Lang = 'fr';

export function isLang(value: string): value is Lang {
  return (LANGS as readonly string[]).includes(value);
}

/** Public address of a page: French at the root, English under /en. */
export function localePath(lang: Lang, path = '/'): string {
  const clean = path.startsWith('/') ? path : `/${path}`;
  if (lang === DEFAULT_LANG) return clean;
  return clean === '/' ? '/en' : `/en${clean}`;
}

/**
 * The address as visitors see it. French pages are built under /fr and served at the root,
 * so while a page is built the router reads /fr/... where the browser reads /...: both must agree.
 */
export function publicPath(pathname: string): string {
  return pathname.replace(/^\/fr(?=\/|$)/, '') || '/';
}

/** The same page in the other language. */
export function switchLangPath(pathname: string, target: Lang): string {
  const bare = publicPath(pathname).replace(/^\/en(?=\/|$)/, '') || '/';
  return localePath(target, bare);
}

const NNBSP = ' ';

// French typography for text typed in the admin: a narrow no-break space
// before : ; ! ? » and after «, so a line never starts with the sign.
export function frenchSpacing(text: string): string {
  return text.replace(/[  ]([:;!?»])/g, `${NNBSP}$1`).replace(/«[  ]/g, `«${NNBSP}`);
}

/** Text of a bilingual value in `lang`, falling back to the other language. */
export function pick(value: Localized | undefined | null, lang: Lang): string {
  if (!value) return '';
  const text = typeof value === 'string' ? value : value[lang] || value.fr || value.en || '';
  return lang === 'fr' ? frenchSpacing(text) : text;
}

export const LOCALE_TAG: Record<Lang, string> = { fr: 'fr-FR', en: 'en-GB' };

/**
 * The language a bilingual value is actually shown in, so a French page can
 * mark an English fallback with lang="en" (and the reverse).
 */
export function shownLang(value: Localized | undefined | null, lang: Lang): Lang | undefined {
  if (!value || typeof value === 'string' || value[lang]) return undefined;
  const other: Lang = lang === 'fr' ? 'en' : 'fr';
  return value[other] ? other : undefined;
}
