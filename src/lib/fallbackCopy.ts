import type { Lang } from './types';

// The wording of the pages shown when something is off (404, error). React
// loads these boundaries with every page, so they read this small module and
// not the whole dictionary in copy.ts, which takes its own text from here.

export const NOT_FOUND = {
  fr: {
    title: 'Il manque une pièce.',
    text: 'La page demandée n’existe pas ou a changé d’adresse.',
    home: 'Revenir à l’accueil',
    suggestions: 'Quelques projets à regarder',
  },
  en: {
    title: 'A piece is missing.',
    text: 'The page you asked for does not exist or has moved.',
    home: 'Back to the home page',
    suggestions: 'A few projects to look at',
  },
} satisfies Record<Lang, Record<string, string>>;

export const ERROR = {
  fr: {
    title: 'Quelque chose a mal tourné.',
    text: 'Une erreur inattendue s’est produite. Elle a été signalée.',
    retry: 'Réessayer',
    home: 'Revenir à l’accueil',
  },
  en: {
    title: 'Something went wrong.',
    text: 'An unexpected error occurred. It has been reported.',
    retry: 'Try again',
    home: 'Back to the home page',
  },
} satisfies Record<Lang, Record<string, string>>;

/** The language of an address: English pages live under /en. */
export function langOfPath(pathname: string): Lang {
  return /^\/en(\/|$)/.test(pathname) ? 'en' : 'fr';
}
