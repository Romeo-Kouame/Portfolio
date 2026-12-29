import { getCopy } from './copy';
import { parseLines, parseStack, tellingSentence, truncate } from './format';
import { projectSummary } from './gallery';
import { LANGS, pick } from './i18n';
import type { Lang, Localized, Project } from './types';

// How a project was tackled, read from the lines typed in /admin or in its sheet.

const BULLET = /^\s*[•\-–]\s+/;

export interface ApproachStep {
  /** "Comprendre"; empty when the line was not named. */
  name: string;
  text: string;
}

/** « Comprendre | ce que j’ai fait », a line each. A line without a name is told as it is. */
export function approachSteps(value: Localized | undefined, lang: Lang): ApproachStep[] {
  return parseLines(value, lang).map((line) => {
    const [head, ...rest] = line.replace(BULLET, '').split('|');
    const text = rest.join('|').trim();
    return text ? { name: head.trim(), text } : { name: '', text: head.trim() };
  });
}

/** What was done at step `index` of the method; the step is named in either language. */
export function approachAt(value: Localized | undefined, lang: Lang, index: number): string {
  const names = LANGS.map((code) => getCopy(code).method.steps[index]?.title.toLowerCase());
  return approachSteps(value, lang).find((step) => names.includes(step.name.toLowerCase()))?.text ?? '';
}

export interface Decision {
  chosen: string;
  rejected: string;
  why: string;
}

const RATHER = /\s+(?:plutôt qu(?:e\s+|['’])|au lieu d(?:e\s+|['’])|rather than\s+|instead of\s+)/i;
const capital = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

/** The first decision of the sheet, « Ceci plutôt que cela | pourquoi »: the one that shaped the project. */
export function keyDecision(value: Localized | undefined, lang: Lang): Decision | null {
  const first = parseStack(value, lang)[0];
  if (!first) return null;
  const [chosen, ...rejected] = first.name.replace(BULLET, '').split(RATHER);
  return { chosen: capital(chosen.trim()), rejected: capital(rejected.join(' ').trim()), why: first.why };
}

/** « avant | après », on one line. */
export function beforeAfter(value: Localized | undefined, lang: Lang): { before: string; after: string } | null {
  const [line] = parseStack(value, lang);
  return line?.why ? { before: line.name.replace(BULLET, ''), after: line.why } : null;
}

/** A text written as « • » lines, as a list; what comes before the first one introduces it. */
export function points(text: string): { intro: string; items: string[] } {
  const lines = text
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
  const first = lines.findIndex((line) => line.startsWith('•'));
  if (first < 0) return { intro: text, items: [] };
  return { intro: lines.slice(0, first).join('\n'), items: lines.slice(first).map((line) => line.replace(BULLET, '')) };
}

/** « Prix : comparé aux annonces… »: the word that names a point, and the rest. */
export function namedPoint(item: string): { name: string; text: string } {
  const match = /^([^:.,;]{2,28}?)\s?:\s+(.+)$/s.exec(item);
  return match ? { name: match[1].trim(), text: match[2] } : { name: '', text: item };
}

/** The sentence of a card: the problem when it was written in one line, otherwise what the project does. */
export function hookOf(project: Pick<Project, 'hook' | 'summary' | 'projectDesc'>, lang: Lang): string {
  return pick(project.hook, lang).trim() || projectSummary(project, lang);
}

/** The project in three lines, for whoever reads nothing else: only what is known is said. */
export function briefOf(
  project: Pick<Project, 'hook' | 'problem' | 'decisions' | 'result'> & { outcome?: Localized },
  lang: Lang,
): { problem: string; decision: string; result: string } {
  const short = (field: Localized | undefined) => truncate(tellingSentence(points(pick(field, lang)).items[0] || pick(field, lang)), 150);
  return {
    problem: pick(project.hook, lang).trim() || short(project.problem),
    decision: parseStack(project.decisions, lang)[0]?.name.replace(BULLET, '') ?? '',
    result: pick(project.outcome, lang).trim() || short(project.result),
  };
}
