import type { MetadataRoute } from 'next';
import { getContent } from '@/lib/content';
import { localePath } from '@/lib/i18n';
import { SITE_URL } from '@/lib/site';

const PAGES = ['/', '/projets', '/parcours', '/a-propos', '/contact', '/cv'];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const content = await getContent();
  const lastModified = content.updatedAt ? new Date(content.updatedAt) : new Date();
  const paths = [...PAGES, ...(content.uses.length > 0 ? ['/outils'] : []), ...content.projects.map((project) => `/projets/${project.slug}`)];
  return paths.map((path) => ({
    url: `${SITE_URL}${localePath('fr', path)}`,
    lastModified,
    alternates: { languages: { fr: `${SITE_URL}${localePath('fr', path)}`, en: `${SITE_URL}${localePath('en', path)}` } },
  }));
}
