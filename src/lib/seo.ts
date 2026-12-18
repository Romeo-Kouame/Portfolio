import type { Metadata } from 'next';
import { localePath } from './i18n';
import { SITE_URL } from './site';
import type { Lang } from './types';

/** Canonical address and its translation, for one page in both languages. */
export function alternates(lang: Lang, path: string): Metadata['alternates'] {
  return {
    canonical: localePath(lang, path),
    languages: { fr: localePath('fr', path), en: localePath('en', path), 'x-default': localePath('fr', path) },
    // The projects as a feed, for readers that follow the site.
    types: { 'application/feed+json': '/feed.json' },
  };
}

export function absoluteUrl(path: string): string {
  return path.startsWith('http') ? path : `${SITE_URL}${path}`;
}

/** Serialises JSON-LD safely inside a script tag. */
export function jsonLd(data: unknown): { __html: string } {
  return { __html: JSON.stringify(data).replace(/</g, '\\u003c') };
}
