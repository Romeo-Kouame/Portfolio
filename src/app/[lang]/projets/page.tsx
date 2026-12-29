import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { HEAD_SCENES } from '@/components/brick/scenes';
import { PageHead } from '@/components/page/PageHead';
import { PageTransition } from '@/components/page/PageTransition';
import body from '@/components/page/Body.module.css';
import { ProjectCard } from '@/components/project/ProjectCard';
import { type FilterCopy, type FilterEntry, ProjectFilter } from '@/components/project/ProjectFilter';
import { type CardProject, toCard } from '@/lib/card';
import { getContent } from '@/lib/content';
import { getCopy } from '@/lib/copy';
import { homeTrail } from '@/lib/crumbs';
import { formatMonth, isoMonth, shortName } from '@/lib/format';
import { isCaseStudy } from '@/lib/gallery';
import { isLang, localePath, pick } from '@/lib/i18n';
import { alternates } from '@/lib/seo';
import { share } from '@/lib/share';

export async function generateMetadata({ params }: PageProps<'/[lang]/projets'>): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  const copy = getCopy(lang);
  return {
    title: copy.projects.title,
    description: copy.projects.intro,
    alternates: alternates(lang, '/projets'),
    ...(await share(lang, { title: copy.projects.title, description: copy.projects.intro, path: '/projets', image: { page: 'projets' } })),
  };
}

export default async function ProjectsPage({ params }: PageProps<'/[lang]/projets'>) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const copy = getCopy(lang);
  const content = await getContent();
  // The cards are drawn here, on the server; the tray in the browser only gets
  // what it sorts and filters on, and its own wording, in this page's language.
  const cards = (list: typeof content.featured) => list.map((project) => toCard(project, lang, content.skills));
  const listed = [...content.featured, ...content.others];
  const studies = cards(listed.filter(isCaseStudy));
  const others = cards(listed.filter((project) => !isCaseStudy(project)));
  const archived = cards(content.archived);
  const entry = (project: CardProject): FilterEntry => ({
    slug: project.slug,
    name: shortName(project),
    href: localePath(lang, `/projets/${project.slug}`),
    sector: pick(project.sector, lang) || pick(project.domain, lang),
    tags: project.tags || [],
    date: project.date,
    dateLabel: formatMonth(project.date, lang, copy.career.present),
    isoDate: isoMonth(project.date),
    status: project.status ? copy.status[project.status] || '' : '',
  });
  const tiles = Object.fromEntries(
    [...studies, ...others].map((project) => [
      project.slug,
      <ProjectCard key={project.slug} project={project} lang={lang} tint={listed.findIndex((item) => item.slug === project.slug)} />,
    ]),
  );
  const p = copy.projects;
  const filterCopy: FilterCopy = {
    countOne: p.count(1).replace('1', '{n}'),
    countMany: p.count(2).replace('2', '{n}'),
    archives: p.archives,
    archivesIntro: p.archivesIntro,
    studies: p.studies,
    others: p.others,
    filterAll: p.filterAll,
    filterEmpty: p.filterEmpty,
    filterLabel: p.filterLabel,
    filterMore: p.filterMore,
    filterLess: p.filterLess,
    reset: p.reset,
    searchHint: p.searchHint,
    searchLabel: p.searchLabel,
    sectorAll: p.sectorAll,
    sectorLabel: p.sectorLabel,
    sortFeatured: p.sortFeatured,
    sortLabel: p.sortLabel,
    sortRecent: p.sortRecent,
    view: p.view,
    viewGallery: p.viewGallery,
    viewList: p.viewList,
  };

  return (
    <PageTransition>
      <PageHead
        crumbs={homeTrail(getCopy(lang), lang, copy.projects.title)}
        title={copy.projects.title}
        intro={copy.projects.intro}
        scene={HEAD_SCENES.projects}
        compact
      />
      <div className={body.body} data-field="paper">
        <div className="container">
          <ProjectFilter copy={filterCopy} locale={lang} studies={studies.map(entry)} others={others.map(entry)} archived={archived.map(entry)} tiles={tiles} />
        </div>
      </div>
    </PageTransition>
  );
}
