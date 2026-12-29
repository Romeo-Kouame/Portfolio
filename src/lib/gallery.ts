import { firstSentence } from './format';
import { pick } from './i18n';
import { partsOf } from './parts';
import type { Lang, Project, Skill } from './types';

/** The hour of a tile without a picture. One per sector, so the same sector always looks the same. */
export const TONES = ['dusk', 'dawn', 'sunrise'] as const;
export type Tone = (typeof TONES)[number];

export function toneFor(key: string): Tone {
  let hash = 0;
  for (const char of key.toLowerCase()) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  return TONES[hash % TONES.length];
}

/** What a gallery card needs of a project. The case study stays on the server. */
export type CardProject = Pick<Project, 'projectName' | 'date' | 'status' | 'sector' | 'domain' | 'tags' | 'summary' | 'hook' | 'images' | 'imageUrl'> & {
  slug: string;
  /** The keys of the stack's parts it uses, for the inventory to light it. */
  parts?: string;
};

/**
 * A project trimmed to its card: the sentence already chosen in `lang` and the
 * cover picture only. The gallery page then carries cards, not every case study.
 */
export function toCard(project: CardProject & Pick<Project, 'projectDesc'>, lang: Lang, skills?: Skill[]): CardProject {
  const cover = project.images?.find((image) => image?.url);
  return {
    ...(skills ? { parts: partsOf(project.tags, skills) } : {}),
    slug: project.slug,
    projectName: project.projectName,
    date: project.date,
    status: project.status,
    sector: project.sector,
    domain: project.domain,
    tags: project.tags,
    summary: projectSummary(project, lang),
    hook: pick(project.hook, lang) || undefined,
    images: cover ? [cover] : undefined,
    imageUrl: project.imageUrl,
  };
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
export function coverImage(project: Pick<Project, 'images' | 'imageUrl'>, lang: Lang): { url: string; alt: string; blur?: string } | null {
  const first = project.images?.find((image) => image?.url);
  if (first) return { url: first.url, alt: pick(first.alt, lang) || pick(first.caption, lang), blur: first.blur || undefined };
  return project.imageUrl ? { url: project.imageUrl, alt: '' } : null;
}

/**
 * Told in full: the need, the answer, who did what and with which tools. Such a sheet
 * stands among the case studies; the others keep the same card, under « Autres projets ».
 */
export function isCaseStudy(project: Pick<Project, 'problem' | 'solution' | 'role' | 'tags'>): boolean {
  return [project.problem, project.solution, project.role].every((text) => pick(text, 'fr').trim()) && Boolean(project.tags?.length);
}

/** Newest first; undated projects last, in their original order. */
export function byRecent<T extends Pick<Project, 'date'>>(list: T[]): T[] {
  const key = (project: T) => (project.date && project.date !== 'Present' ? project.date : project.date === 'Present' ? '9999' : '');
  return list
    .map((project, index) => ({ project, index }))
    .sort((a, b) => key(b.project).localeCompare(key(a.project)) || a.index - b.index)
    .map(({ project }) => project);
}

/** Projects close to this one: same sector first, then shared technologies. */
export function relatedProjects<T extends Pick<Project, 'sector' | 'tags' | 'archived'>>(project: T, pool: T[], max = 2): T[] {
  const sector = pick(project.sector, 'fr').toLowerCase();
  const tags = new Set((project.tags || []).map((tag) => tag.toLowerCase()));
  return pool
    .filter((item) => item !== project && !item.archived)
    .map((item, index) => ({
      item,
      index,
      score: (sector && pick(item.sector, 'fr').toLowerCase() === sector ? 3 : 0) + (item.tags || []).filter((tag) => tags.has(tag.toLowerCase())).length,
    }))
    .filter(({ score }) => score >= 3)
    .sort((a, b) => b.score - a.score || a.index - b.index)
    .slice(0, max)
    .map(({ item }) => item);
}

/** One sentence per part, for readers in a hurry; nothing when the parts are that short already. */
export function inBrief(parts: { title: string; text: string }[]): { title: string; text: string }[] {
  const told = parts.filter((part) => part.text.trim());
  const brief = told.map(({ title, text }) => ({ title, text: firstSentence(text.replace(/\s+/g, ' ')) }));
  const saved = told.some((part, i) => part.text.trim().length > brief[i].text.length * 1.6);
  return brief.length >= 2 && saved ? brief : [];
}
