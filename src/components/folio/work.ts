import type { Content } from '@/lib/content';
import type { Copy } from '@/lib/copy';
import { domainIndex, hookOf } from '@/lib/approach';
import { shortName } from '@/lib/format';
import { coverImage, projectSummary } from '@/lib/gallery';
import { localePath, pick } from '@/lib/i18n';
import type { Lang } from '@/lib/types';

/** One project of the "Work" section, as the card and the list both show it. */
export interface WorkItem {
  slug: string;
  name: string;
  href: string;
  summary: string;
  /** The problem in one sentence, for the folder shown on phones. */
  hook: string;
  /** The shade of its domain (approach.ts), or -1. */
  shade: number;
  image: { url: string; alt: string; blur?: string };
  facts: { label: string; value: string }[];
  tags: string[];
}

/** The role as a short title: "Lead back-end, en binôme avec…" gives "Lead back-end". */
function shortRole(role: string): string {
  const head = role.split(/[,;(]/)[0].trim();
  return head.length <= 42 ? head : '';
}

/** The listed projects that have a picture, featured first. */
export function workItems(content: Content, lang: Lang, copy: Copy): WorkItem[] {
  const items: WorkItem[] = [];
  for (const project of [...content.featured, ...content.others]) {
    const image = coverImage(project, lang);
    if (!image) continue;
    const facts: WorkItem['facts'] = [];
    const year = project.date?.slice(0, 4);
    if (year) facts.push({ label: copy.folio.year, value: year });
    const role = shortRole(pick(project.role, lang));
    if (role) facts.push({ label: copy.folio.role, value: role });
    const sector = pick(project.sector, lang);
    if (facts.length < 2 && sector) facts.push({ label: copy.folio.sector, value: sector });
    items.push({
      slug: project.slug,
      name: shortName(project),
      href: localePath(lang, `/projets/${project.slug}`),
      summary: projectSummary(project, lang),
      hook: hookOf(project, lang),
      shade: domainIndex(project),
      image: { ...image, alt: image.alt || shortName(project) },
      facts: facts.slice(0, 2),
      tags: (project.tags || []).slice(0, 3),
    });
  }
  return items;
}
