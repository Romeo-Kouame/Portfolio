import { getContent } from '@/lib/content';
import { shortName } from '@/lib/format';
import { projectSummary } from '@/lib/gallery';
import { pick } from '@/lib/i18n';
import { SITE_URL } from '@/lib/site';

export const revalidate = 3600;

/** The site in plain text, for assistants asked about this profile. */
export async function GET() {
  const { header, featured, others } = await getContent();
  const lines = [
    `# ${header.name}`,
    '',
    `> ${pick(header.title, 'fr')}. ${pick(header.description, 'fr')}`,
    '',
    '## Pages',
    `- [Projets](${SITE_URL}/projets)`,
    `- [Parcours](${SITE_URL}/parcours)`,
    `- [À propos](${SITE_URL}/a-propos)`,
    `- [Contact](${SITE_URL}/contact)`,
    `- [CV](${SITE_URL}/cv)`,
    `- [English version](${SITE_URL}/en)`,
    '',
    '## Projets',
    ...[...featured, ...others].map((project) => `- [${shortName(project)}](${SITE_URL}/projets/${project.slug}) : ${projectSummary(project, 'fr')}`),
    '',
  ];
  return new Response(lines.join('\n'), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
