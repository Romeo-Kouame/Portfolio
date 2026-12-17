import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { PartLight } from '@/components/brick/PartLight';
import { careerGroups } from '@/components/career/entries';
import { Timeline } from '@/components/career/Timeline';
import { Closing } from '@/components/home/Closing';
import { Hero } from '@/components/home/Hero';
import { Identity } from '@/components/home/Identity';
import { Inventory } from '@/components/home/Inventory';
import { Method } from '@/components/home/Method';
import styles from '@/components/home/Sections.module.css';
import { PageTransition } from '@/components/page/PageTransition';
import { ProjectTile } from '@/components/project/ProjectTile';
import { CvButton } from '@/components/site/CvButton';
import { ButtonLink } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { getContent, leadProject } from '@/lib/content';
import { getCopy } from '@/lib/copy';
import { shortName, tellingSentence, truncate } from '@/lib/format';
import { toCard } from '@/lib/gallery';
import { isLang, localePath, pick } from '@/lib/i18n';
import { inventory } from '@/lib/parts';
import { personSchema } from '@/lib/person';
import { alternates, jsonLd } from '@/lib/seo';
import type { Lang } from '@/lib/types';

/** Parts named in the opening call-out. */
const CALLOUT_PARTS = 6;

export async function generateMetadata({ params }: PageProps<'/[lang]'>): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  const copy = getCopy(lang);
  return {
    title: { absolute: copy.meta.homeTitle },
    description: copy.meta.description,
    alternates: alternates(lang, '/'),
    openGraph: {
      title: copy.meta.homeTitle,
      description: copy.meta.description,
      url: localePath(lang, '/'),
      images: [{ url: `/og?lang=${lang}`, width: 1200, height: 630 }],
    },
    twitter: { card: 'summary_large_image', title: copy.meta.homeTitle, description: copy.meta.description, images: [`/og?lang=${lang}`] },
  };
}

/** The lead opens large; then pairs, and a set left alone takes the whole row. */
function setSize(index: number, count: number): 'large' | 'wide' | 'regular' {
  if (index === 0) return 'large';
  const paired = count - 1;
  return paired % 2 === 1 && index === count - 1 ? 'wide' : 'regular';
}

export default async function HomePage({ params }: PageProps<'/[lang]'>) {
  const { lang: raw } = await params;
  if (!isLang(raw)) notFound();
  const lang: Lang = raw;
  const copy = getCopy(lang);
  const content = await getContent();
  const { header } = content;
  const lead = leadProject(content);
  const listed = [...content.featured, ...content.others];
  const parts = inventory(
    content.skills,
    listed.map((project) => ({ tags: project.tags, name: shortName(project) })),
  );
  const sets = content.featured.map((project) => toCard(project, lang, content.skills));
  const busy = header.availabilityStatus === 'busy';
  const availability = pick(header.availabilityLabel, lang) || (busy ? copy.busy : copy.available);

  // Each method step, as it happened on the lead project (its own case study).
  const examples = lead ? [lead.problem, lead.architecture, lead.solution, lead.result].map((field) => truncate(tellingSentence(pick(field, lang)), 190)) : [];
  const total = copy.method.steps.length;
  const steps = copy.method.steps.map((step, i) => ({ ...step, position: copy.method.step(i + 1, total), example: examples[i] }));

  return (
    <PageTransition>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(personSchema(content, lang))} />
      <PartLight />

      <Hero
        tagline={pick(header.tagline, lang) || pick(header.title, lang)}
        name={header.name}
        role={pick(header.title, lang)}
        availability={availability}
        busy={busy}
        cv={<CvButton lang={lang} content={content} from="hero" />}
        write={
          <ButtonLink href={localePath(lang, '/contact')} variant="outline">
            {copy.writeMe}
            <Icon name="arrowRight" data-motion="right" />
          </ButtonLink>
        }
        parts={parts.filter((part) => part.count > 0).slice(0, CALLOUT_PARTS)}
        partsTitle={copy.build.parts}
        partsHint={copy.build.partsHint}
        allParts={{ href: '#inventory-title', label: copy.build.allParts }}
        steps={steps.map((step, i) => ({ href: `#etape-${i + 1}`, label: copy.build.stepLink(i + 1, total, step.title) }))}
        stepsLabel={copy.build.steps}
      />

      <Method title={copy.method.title} exampleLabel={lead ? copy.method.example(shortName(lead)) : undefined} steps={steps} />

      <Identity lang={lang} content={content} />

      <section className={styles.section} data-field="paper" data-defer="" aria-labelledby="projects-title">
        <div className="container">
          <div className={styles.head}>
            <div>
              <h2 id="projects-title" className={styles.title}>
                {copy.projects.homeTitle}
              </h2>
              <p className={styles.intro}>{copy.projects.homeIntro}</p>
            </div>
            <Link className={styles.more} href={localePath(lang, '/projets')}>
              {copy.projects.all} ({listed.length})
              <Icon name="arrowRight" size={20} />
            </Link>
          </div>
          <div className={styles.sets}>
            {sets.map((project, i) => (
              <ProjectTile key={project.slug} project={project} lang={lang} size={setSize(i, sets.length)} />
            ))}
          </div>
        </div>
      </section>

      <Inventory lang={lang} parts={parts} />

      <section className={styles.section} data-field="sky" data-studs="" data-defer="" aria-labelledby="career-title">
        <div className="container">
          <div className={styles.head}>
            <div>
              <h2 id="career-title" className={styles.title}>
                {copy.career.homeTitle}
              </h2>
              <p className={styles.intro}>{copy.career.homeIntro}</p>
            </div>
            <Link className={styles.more} href={localePath(lang, '/parcours')}>
              {copy.career.full}
              <Icon name="arrowRight" size={20} />
            </Link>
          </div>
          <Timeline groups={careerGroups(lang, content, true)} />
        </div>
      </section>

      {content.testimonials.length > 0 ? (
        <section className={styles.section} data-field="paper" data-defer="" aria-labelledby="quotes-title">
          <div className="container">
            <h2 id="quotes-title" className={`${styles.title} ${styles.head}`}>
              {copy.testimonials}
            </h2>
            <div className={styles.quotes}>
              {content.testimonials.map((item) => (
                <figure key={item.id}>
                  <blockquote className={styles.quote}>{pick(item.quote, lang)}</blockquote>
                  <figcaption className={styles.quoteBy}>
                    {item.name}
                    {item.role ? `, ${pick(item.role, lang)}` : ''}
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      <Closing lang={lang} content={content} />
    </PageTransition>
  );
}
