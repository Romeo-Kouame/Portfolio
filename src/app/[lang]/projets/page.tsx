import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { HEAD_SCENES } from '@/components/brick/scenes';
import { PageHead } from '@/components/page/PageHead';
import { PageTransition } from '@/components/page/PageTransition';
import body from '@/components/page/Body.module.css';
import { ProjectFilter } from '@/components/project/ProjectFilter';
import { getContent } from '@/lib/content';
import { getCopy } from '@/lib/copy';
import { toCard } from '@/lib/gallery';
import { isLang, localePath } from '@/lib/i18n';
import { alternates } from '@/lib/seo';

export async function generateMetadata({ params }: PageProps<'/[lang]/projets'>): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  const copy = getCopy(lang);
  return {
    title: copy.projects.title,
    description: copy.projects.intro,
    alternates: alternates(lang, '/projets'),
    openGraph: {
      title: copy.projects.title,
      description: copy.projects.intro,
      url: localePath(lang, '/projets'),
      images: [{ url: `/og?lang=${lang}&page=projets`, width: 1200, height: 630 }],
    },
  };
}

export default async function ProjectsPage({ params }: PageProps<'/[lang]/projets'>) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const copy = getCopy(lang);
  const content = await getContent();
  // Only what the cards show travels to the browser, in this page's language.
  const cards = (list: typeof content.featured) => list.map((project) => toCard(project, lang, content.skills));

  return (
    <PageTransition>
      <PageHead title={copy.projects.title} intro={copy.projects.intro} scene={HEAD_SCENES.projects} />
      <div className={body.body} data-field="paper">
        <div className="container">
          <ProjectFilter lang={lang} featured={cards(content.featured)} others={cards(content.others)} archived={cards(content.archived)} />
        </div>
      </div>
    </PageTransition>
  );
}
