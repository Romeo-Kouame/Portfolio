// The stack as the parts inventory of the book: each technology is a piece
// with a colour for its area, and a project's pieces are the skills it uses.
import type { BrickColor } from '@/components/brick/geometry';
import { usesSkill } from './tech';
import type { Project, Skill } from './types';

export const AREAS = ['backend', 'frontend', 'database', 'devops', 'design', 'other'] as const;

const AREA_COLORS: Record<string, BrickColor> = {
  backend: 'blue',
  frontend: 'yellow',
  database: 'white',
  devops: 'plate',
  design: 'red',
  other: 'plate',
};

export function areaOf(skill: Pick<Skill, 'category'>): string {
  return (AREAS as readonly string[]).includes(skill.category || '') ? (skill.category as string) : 'other';
}

export function colorOf(skill: Pick<Skill, 'category'>): BrickColor {
  return AREA_COLORS[areaOf(skill)];
}

/** A stable key for a technology, safe in an attribute list. */
export function partKey(name: string): string {
  return name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9+#]+/g, '-')
    .replace(/^-|-$/g, '');
}

export interface Part {
  key: string;
  name: string;
  area: string;
  color: BrickColor;
  /** Projects of the portfolio that use it. */
  count: number;
  /** Their names, when known: shown when the piece is pointed at. */
  sets: string[];
}

/** Every skill as a part, counted against the listed projects; most used first. */
export function inventory(skills: Skill[], projects: (Pick<Project, 'tags'> & { name?: string })[]): Part[] {
  const seen = new Set<string>();
  return skills
    .filter((skill) => skill.name && skill.name.trim())
    .map((skill, index) => ({
      index,
      part: {
        key: partKey(skill.name),
        name: skill.name.trim(),
        area: areaOf(skill),
        color: colorOf(skill),
        count: projects.filter((project) => usesSkill(project.tags, skill.name)).length,
        sets: projects.filter((project) => project.name && usesSkill(project.tags, skill.name)).map((project) => project.name as string),
      },
    }))
    .filter(({ part }) => (seen.has(part.key) ? false : (seen.add(part.key), true)))
    .sort((a, b) => b.part.count - a.part.count || a.index - b.index)
    .map(({ part }) => part);
}

/** The keys of the parts a project uses, space-separated for [data-parts~=key]. */
export function partsOf(tags: string[] | undefined, skills: Skill[]): string {
  return skills
    .filter((skill) => skill.name && usesSkill(tags, skill.name))
    .map((skill) => partKey(skill.name))
    .join(' ');
}
