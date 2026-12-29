import { methodFacts } from '@/data/plainTexts';
import { approachAt } from '@/lib/approach';
import { type Content, leadProject } from '@/lib/content';
import type { Copy } from '@/lib/copy';
import { shortName, tellingSentence } from '@/lib/format';
import { localePath, pick } from '@/lib/i18n';
import type { Lang } from '@/lib/types';

export interface MethodExample {
  label: string;
  href: string;
  text: string;
}

/** Longer than this, a fact is a paragraph: better none than one cut short. */
const LONGEST = 170;

/**
 * One real fact per step of the method, each from another project: the approach typed for it
 * first, then the fact known for this step, then a sentence of the lead project's own sheet.
 */
export function methodExamples(content: Content, lang: Lang, copy: Copy): (MethodExample | undefined)[] {
  const listed = [...content.featured, ...content.others];
  const lead = leadProject(content);
  const used = new Map<string, number>();
  return copy.method.steps.map((_, step) => {
    const told = listed
      .map((project) => ({ project, text: approachAt(project.approach, lang, step) }))
      .filter(({ text }) => text)
      // The project quoted least so far, then the order of the list.
      .sort((a, b) => (used.get(a.project.slug) ?? 0) - (used.get(b.project.slug) ?? 0))[0];
    const fact = methodFacts[step];
    const known = fact && listed.find((project) => project.slug === fact.slug);
    const sentence = tellingSentence(pick(lead && [lead.problem, lead.architecture, lead.solution, undefined, lead.result][step], lang));
    const project = told?.project ?? known ?? lead;
    const text = told?.text ?? (known ? pick(fact.text, lang) : sentence.length <= LONGEST ? sentence : '');
    if (!project || !text) return undefined;
    used.set(project.slug, (used.get(project.slug) ?? 0) + 1);
    return { label: copy.method.example(shortName(project)), href: localePath(lang, `/projets/${project.slug}`), text };
  });
}
