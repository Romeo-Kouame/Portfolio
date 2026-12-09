import { pick } from './i18n';
import type { Lang, Project } from './types';

/** The colour family of a tile without a picture. One per sector, so the same sector always looks the same. */
export const TONES = ['paper', 'lime', 'stamp', 'night'] as const;
export type Tone = (typeof TONES)[number];

export function toneFor(key: string): Tone {
  let hash = 0;
  for (const char of key.toLowerCase()) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  return TONES[hash % TONES.length];
}

/** "What it does": the summary if written, otherwise the first sentence of the description. */
export function projectSummary(project: Pick<Project, 'summary' | 'projectDesc'>, lang: Lang): string {
  const summary = pick(project.summary, lang).trim();
  if (summary) return summary;
  const desc = pick(project.projectDesc, lang).replace(/\s+/g, ' ').trim();
  const end = desc.search(/[.!?](\s|$)/);
  return end > 0 ? desc.slice(0, end + 1) : desc;
}

/** The picture shown on the tile: the first screenshot, or the older single image. */
export function coverImage(project: Pick<Project, 'images' | 'imageUrl'>, lang: Lang): { url: string; alt: string } | null {
  const first = project.images?.find((image) => image?.url);
  if (first) return { url: first.url, alt: pick(first.alt, lang) || pick(first.caption, lang) };
  return project.imageUrl ? { url: project.imageUrl, alt: '' } : null;
}

/** Newest first; undated projects last, in their original order. */
export function byRecent<T extends Pick<Project, 'date'>>(list: T[]): T[] {
  const key = (project: T) => (project.date && project.date !== 'Present' ? project.date : project.date === 'Present' ? '9999' : '');
  return list
    .map((project, index) => ({ project, index }))
    .sort((a, b) => key(b.project).localeCompare(key(a.project)) || a.index - b.index)
    .map(({ project }) => project);
}
