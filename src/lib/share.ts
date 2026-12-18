import type { Metadata } from 'next';
import { getContent } from './content';
import { localePath } from './i18n';
import type { Lang } from './types';

interface Page {
  title: string;
  description?: string;
  path: string;
  /** Which picture /og draws: a page of the site or a project. None is the home picture. */
  image?: { page: string } | { project: string };
  type?: 'website' | 'article';
}

// Bumped when the picture changes, so apps that keep link previews fetch the new one.
const IMAGE_VERSION = '2';

/**
 * What a link preview shows for one page (WhatsApp, LinkedIn, X, Slack…): the title with the
 * owner's name, the text, the address, and a 1200 × 630 picture. A page's openGraph replaces the
 * layout's whole, so every field is set here, not left to the layout.
 */
export async function share(lang: Lang, { title, description, path, image, type = 'website' }: Page): Promise<Pick<Metadata, 'openGraph' | 'twitter'>> {
  const { header } = await getContent();
  const full = title.includes(header.name) ? title : `${title} · ${header.name}`;
  const query = image ? ('project' in image ? `&project=${encodeURIComponent(image.project)}` : `&page=${image.page}`) : '';
  const images = [{ url: `/og?lang=${lang}${query}&v=${IMAGE_VERSION}`, width: 1200, height: 630, alt: full, type: 'image/jpeg' }];
  return {
    openGraph: {
      type,
      siteName: header.name,
      locale: lang === 'fr' ? 'fr_FR' : 'en_GB',
      alternateLocale: lang === 'fr' ? 'en_GB' : 'fr_FR',
      title: full,
      description,
      url: localePath(lang, path),
      images,
    },
    twitter: { card: 'summary_large_image', title: full, description, images },
  };
}
