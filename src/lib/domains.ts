import type { Localized, Project } from './types';

/**
 * The domains a project can belong to: one short list, so that every sheet says
 * it the same way and the filter never offers two words for the same thing.
 */
export const DOMAINS = [
  { fr: 'Commerce', en: 'Commerce' },
  { fr: 'Immobilier', en: 'Real estate' },
  { fr: 'Éducation', en: 'Education' },
  { fr: 'Santé', en: 'Health' },
  { fr: 'Finance', en: 'Finance' },
  { fr: 'Associations', en: 'Non-profits' },
  { fr: 'Événementiel', en: 'Events' },
  { fr: 'Services', en: 'Services' },
  { fr: 'Site personnel', en: 'Personal website' },
] as const;

// Sheets saved before the list existed said it in their own words.
const EARLIER: Record<string, string> = {
  'paiement et e-commerce': 'Commerce',
  marketplace: 'Commerce',
  'site institutionnel': 'Associations',
  'site événementiel': 'Événementiel',
};

const inFrench = (value: Localized | undefined) => (typeof value === 'string' ? value : value?.fr || '').trim();

function find(words: string) {
  const wanted = (EARLIER[words.toLowerCase()] || words).toLowerCase();
  return DOMAINS.find((domain) => domain.fr.toLowerCase() === wanted);
}

/** The project's domain from the list; what was typed when it matches nothing. */
export function domainOf(project: Pick<Project, 'sector' | 'domain'>): Localized | undefined {
  return find(inFrench(project.sector)) || find(inFrench(project.domain)) || (inFrench(project.sector) ? project.sector : project.domain);
}
