import { getLanguageLevelLabel } from '@/data/languageLevels';
import { getContent } from '@/lib/content';
import { externalUrl, shortName } from '@/lib/format';
import { projectSummary } from '@/lib/gallery';
import { pick } from '@/lib/i18n';
import { SITE_URL } from '@/lib/site';

export const revalidate = 3600;

/** The site in plain text, for assistants asked about this profile. */
export async function GET() {
  const { header, featured, others, skills, experiences, languages, contact } = await getContent();
  const where = pick(contact.address, 'fr');
  const spoken = languages
    .filter((language) => pick(language.name, 'fr'))
    .map((language) => `${pick(language.name, 'fr')}${language.level ? ` (${getLanguageLevelLabel(language.level, 'fr')})` : ''}`);
  const links = [
    contact.email ? `- E-mail : ${contact.email}` : '',
    contact.linkedIn ? `- LinkedIn : ${externalUrl(contact.linkedIn)}` : '',
    contact.github ? `- GitHub : ${externalUrl(contact.github)}` : '',
    `- Formulaire : ${SITE_URL}/contact`,
  ].filter(Boolean);
  const lines = [
    `# ${header.name}`,
    '',
    `> ${pick(header.title, 'fr')}. ${pick(header.description, 'fr')}`,
    '',
    '## Profil',
    ...(where ? [`- Basé à : ${where}`] : []),
    ...(spoken.length ? [`- Langues : ${spoken.join(', ')}`] : []),
    ...(skills.length
      ? [
          `- Outils : ${skills
            .map((skill) => skill.name)
            .filter(Boolean)
            .join(', ')}`,
        ]
      : []),
    '',
    ...(experiences.length
      ? [
          '## Parcours',
          ...experiences.map((item) => {
            const years = [item.startYear, item.endYear === 'Present' ? 'aujourd’hui' : item.endYear].filter(Boolean).join('–');
            return `- ${pick(item.jobtitle, 'fr') || 'Poste'}, ${item.company}${years ? ` (${years})` : ''}`;
          }),
          '',
        ]
      : []),
    '## Pages',
    `- [Projets](${SITE_URL}/projets)`,
    `- [Ma façon de travailler](${SITE_URL}/methode)`,
    `- [Parcours](${SITE_URL}/parcours)`,
    `- [À propos](${SITE_URL}/a-propos)`,
    `- [Contact](${SITE_URL}/contact)`,
    `- [CV](${SITE_URL}/cv)`,
    `- [English version](${SITE_URL}/en)`,
    '',
    '## Projets',
    ...[...featured, ...others].map((project) => {
      const tools = (project.tags || []).join(', ');
      return `- [${shortName(project)}](${SITE_URL}/projets/${project.slug}) : ${projectSummary(project, 'fr')}${tools ? ` Technologies : ${tools}.` : ''}`;
    }),
    '',
    '## Contact',
    ...links,
    '',
  ];
  return new Response(lines.join('\n'), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
