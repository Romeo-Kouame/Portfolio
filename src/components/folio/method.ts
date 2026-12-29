import { approachAt } from '@/lib/approach';
import { type Content, leadProject } from '@/lib/content';
import type { Copy } from '@/lib/copy';
import { shortName, tellingSentence, truncate } from '@/lib/format';
import { localePath, pick } from '@/lib/i18n';
import type { Lang } from '@/lib/types';

export interface MethodExample {
  label: string;
  href: string;
  text: string;
}

/**
 * One real fact per step of the method, each from another project when several have told
 * their approach. Until then, the lead project's own sheet speaks for the steps it covers.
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
    const fallback = lead && [lead.problem, lead.architecture, lead.solution, undefined, lead.result][step];
    const project = told?.project ?? lead;
    const text = told?.text ?? truncate(tellingSentence(pick(fallback, lang)), 170);
    if (!project || !text) return undefined;
    used.set(project.slug, (used.get(project.slug) ?? 0) + 1);
    return { label: copy.method.example(shortName(project)), href: localePath(lang, `/projets/${project.slug}`), text };
  });
}
