import type { Content } from './content';
import { localePath, pick } from './i18n';
import { absoluteUrl } from './seo';
import { SITE_URL } from './site';
import type { Lang } from './types';

/** Who the site is about, for search engines. Only what the pages themselves say. */
export function personSchema(content: Content, lang: Lang) {
  const { header } = content;
  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    '@id': `${SITE_URL}/#person`,
    name: header.name,
    jobTitle: pick(header.title, lang),
    description: pick(header.description, lang),
    url: absoluteUrl(localePath(lang, '/')),
    image: header.photoUrl ? absoluteUrl(header.photoUrl) : undefined,
    email: content.contact.email ? `mailto:${content.contact.email}` : undefined,
    address: { '@type': 'PostalAddress', addressLocality: 'Abidjan', addressCountry: 'CI' },
    alumniOf: [...new Set(content.education.map((item) => pick(item.institution, lang)).filter(Boolean))].map((name) => ({
      '@type': 'EducationalOrganization',
      name,
    })),
    worksFor: content.experiences.filter((item) => item.endYear === 'Present').map((item) => ({ '@type': 'Organization', name: item.company })),
    hasOccupation: {
      '@type': 'Occupation',
      name: pick(header.title, lang),
      occupationLocation: { '@type': 'City', name: 'Abidjan' },
      skills: content.skills.map((skill) => skill.name).join(', '),
    },
    knowsLanguage: content.languages.map((item) => pick(item.name, lang)).filter(Boolean),
    knowsAbout: content.skills.map((skill) => skill.name),
    sameAs: [content.contact.linkedIn, content.contact.github].filter(Boolean),
    mainEntityOfPage: SITE_URL,
  };
}
