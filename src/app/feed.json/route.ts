import { getContent } from '@/lib/content';
import { shortName } from '@/lib/format';
import { coverImage, projectSummary } from '@/lib/gallery';
import { pick } from '@/lib/i18n';
import { absoluteUrl } from '@/lib/seo';
import { SITE_URL } from '@/lib/site';

export const revalidate = 3600;

/** A month (2026-11) as the first day of that month, the date a feed reader expects. */
function published(date: string | undefined): string | undefined {
  return date && /^\d{4}-\d{2}$/.test(date) ? `${date}-01T00:00:00Z` : undefined;
}

/** The projects as a JSON Feed (jsonfeed.org, version 1.1), newest first, in French. */
export async function GET() {
  const { header, projects } = await getContent();
  const items = projects
    .filter((project) => !project.archived)
    .map((project) => {
      const cover = coverImage(project, 'fr');
      return {
        id: absoluteUrl(`/projets/${project.slug}`),
        url: absoluteUrl(`/projets/${project.slug}`),
        title: shortName(project),
        summary: projectSummary(project, 'fr') || undefined,
        content_text: [projectSummary(project, 'fr'), pick(project.problem, 'fr'), pick(project.solution, 'fr'), pick(project.result, 'fr')]
          .filter(Boolean)
          .join('\n\n'),
        image: cover ? absoluteUrl(cover.url) : undefined,
        date_published: published(project.date),
        tags: project.tags && project.tags.length > 0 ? project.tags : undefined,
      };
    })
    .sort((a, b) => (b.date_published || '').localeCompare(a.date_published || ''));

  const feed = {
    version: 'https://jsonfeed.org/version/1.1',
    title: `${header.name} · Projets`,
    home_page_url: `${SITE_URL}/projets`,
    feed_url: `${SITE_URL}/feed.json`,
    language: 'fr',
    authors: [{ name: header.name, url: SITE_URL }],
    items,
  };
  return new Response(JSON.stringify(feed, null, 2), {
    headers: { 'Content-Type': 'application/feed+json; charset=utf-8', 'Cache-Control': 'public, max-age=3600' },
  });
}
