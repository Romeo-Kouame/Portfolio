import type { MetadataRoute } from 'next';
import { getContent } from '@/lib/content';
import { coverImage } from '@/lib/gallery';
import { localePath, LANGS } from '@/lib/i18n';
import { absoluteUrl } from '@/lib/seo';
import { SITE_URL } from '@/lib/site';

// The sections each page is made of: its date is the latest of theirs.
const PAGES: Record<string, string[]> = {
  '/': ['header', 'projects', 'experiences', 'education', 'contactInfo', 'testimonials'],
  '/projets': ['projects'],
  '/methode': ['projects'],
  '/parcours': ['experiences', 'education', 'skills', 'languages', 'certifications'],
  '/a-propos': ['header', 'languages'],
  '/contact': ['contactInfo'],
  '/cv': ['header', 'experiences', 'education', 'projects', 'skills', 'contactInfo'],
  '/accessibilite': [],
  '/confidentialite': [],
};

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const content = await getContent();
  const latest = (sections: string[]): Date | undefined => {
    const times = sections.map((key) => Date.parse(content.savedAt[key] || '')).filter((time) => !Number.isNaN(time));
    return times.length > 0 ? new Date(Math.max(...times)) : undefined;
  };

  const entries = [
    ...Object.entries(PAGES).map(([path, sections]) => ({ path, lastModified: latest(sections), images: [] as string[] })),
    ...(content.uses.length > 0 ? [{ path: '/outils', lastModified: latest(['uses']), images: [] as string[] }] : []),
    ...content.projects.map((project) => {
      const shots = (project.images || []).map((image) => image.url).filter(Boolean);
      const cover = coverImage(project, 'fr');
      return {
        path: `/projets/${project.slug}`,
        lastModified: latest(['projects']),
        images: (shots.length > 0 ? shots : cover ? [cover.url] : []).map(absoluteUrl),
      };
    }),
  ];

  // One entry per language, each naming the other.
  return entries.flatMap(({ path, lastModified, images }) =>
    LANGS.map((lang) => ({
      url: `${SITE_URL}${localePath(lang, path)}`,
      lastModified,
      images: images.length > 0 ? images : undefined,
      alternates: { languages: { fr: `${SITE_URL}${localePath('fr', path)}`, en: `${SITE_URL}${localePath('en', path)}` } },
    })),
  );
}
