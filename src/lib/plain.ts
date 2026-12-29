import { plainTexts } from '@/data/plainTexts';
import type { Localized, Project } from './types';

/** A short mark of a text (FNV-1a), to tell whether it is still the one that was rewritten. */
export function textMark(value: Localized | undefined): string {
  const text = typeof value === 'string' ? value : `${value?.fr ?? ''} ${value?.en ?? ''}`;
  let hash = 0x811c9dc5;
  for (const char of text.replace(/\s+/g, ' ').trim()) hash = Math.imul(hash ^ (char.codePointAt(0) ?? 0), 0x01000193) >>> 0;
  return hash.toString(16).padStart(8, '0');
}

export interface PlainProject {
  /** The result in one line. */
  outcome?: Localized;
  /** The published texts a plain version stands for: told in full under « Comment je l’ai construit ». */
  detail?: Localized;
}

// A name that says nothing on a card, turned round. The address of its page does not move.
const RENAMED: Record<string, string> = {
  'Site Institutionnel — Mission Les Amis du Christ': 'Mission Les Amis du Christ — Site institutionnel',
};

/** The project with its plain texts, wherever the published text is still the one they were written from. */
export function plainProject<T extends Project & { slug: string }>(project: T): T & PlainProject {
  const plain = plainTexts[project.slug];
  const named = { ...project, projectName: RENAMED[project.projectName] ?? project.projectName };
  if (!plain) return named;
  const fits = (part: { for: string; text: Localized } | undefined, source: Localized | undefined) =>
    part && source && part.for === textMark(source) ? part.text : undefined;
  const solution = fits(plain.solution, project.solution);
  const result = fits(plain.result, project.result);
  const replaced = [solution && project.solution, result && project.result].filter((value): value is Localized => Boolean(value));
  const read = (value: Localized, lang: 'fr' | 'en') => (typeof value === 'string' ? value : value[lang] || value.fr || '');
  return {
    ...named,
    solution: solution ?? project.solution,
    result: result ?? project.result,
    outcome: fits(plain.outcome, project.result),
    detail: replaced.length
      ? ({ fr: replaced.map((v) => read(v, 'fr')).join('\n\n'), en: replaced.map((v) => read(v, 'en')).join('\n\n') } as Localized)
      : undefined,
  };
}
