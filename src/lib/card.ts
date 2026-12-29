import { projectPoints } from '@/data/projectPoints';
import { parseFigures, parseLines } from './format';
import { projectSummary } from './gallery';
import { pick } from './i18n';
import { partsOf } from './parts';
import type { Lang, Project, Skill } from './types';

const POINTS = 3;
/** A line longer than this is a sentence of the study, not a point of the card. */
const SHORT = 80;
const BULLET = /^[•\-–]\s+/;

/**
 * Three things the project lets people do: the lines typed in /admin first, then those known
 * for this project, then what its sheet says briefly. Nothing is made up when all are empty.
 */
export function cardPoints(project: Pick<Project, 'points' | 'solution' | 'figures'> & { slug: string }, lang: Lang): string[] {
  const typed = parseLines(project.points, lang).map((line) => line.replace(BULLET, ''));
  if (typed.length > 0) return typed.slice(0, POINTS);
  const known = parseLines(projectPoints[project.slug], lang);
  if (known.length > 0) return known;
  const solution = parseLines(project.solution, lang)
    .filter((line) => BULLET.test(line) && line.length <= SHORT)
    .map((line) => line.replace(BULLET, ''));
  const figures = parseFigures(project.figures, lang).map(({ value, label }) => `${value} ${label}`);
  return (solution.length > 0 ? solution : figures).slice(0, POINTS);
}

/** What a gallery card needs of a project. The case study stays on the server. */
export type CardProject = Pick<
  Project,
  'projectName' | 'date' | 'status' | 'sector' | 'domain' | 'tags' | 'summary' | 'hook' | 'points' | 'images' | 'imageUrl'
> & {
  slug: string;
  /** The keys of the stack's parts it uses, for the inventory to light it. */
  parts?: string;
};

/**
 * A project trimmed to its card: the sentence already chosen in `lang` and the
 * cover picture only. The gallery page then carries cards, not every case study.
 */
export function toCard(project: CardProject & Pick<Project, 'projectDesc' | 'solution' | 'figures'>, lang: Lang, skills?: Skill[]): CardProject {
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
    points: cardPoints(project, lang).join('\n'),
    images: cover ? [cover] : undefined,
    imageUrl: project.imageUrl,
  };
}
