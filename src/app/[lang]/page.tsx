import type { Metadata } from 'next';
import { careerGroups } from '@/components/career/entries';
import { Timeline } from '@/components/career/Timeline';
import { Closing } from '@/components/home/Closing';
import { Identity } from '@/components/home/Identity';
import opening from '@/components/home/Opening.module.css';
import { ProjectStack } from '@/components/home/ProjectStack';
import styles from '@/components/home/Sections.module.css';
import { Stage } from '@/components/home/Stage';
import { Magnetic } from '@/components/motion/Magnetic';
import { SplitTitle } from '@/components/motion/SplitTitle';
import { PageTransition } from '@/components/page/PageTransition';
import { TrackedLink } from '@/components/site/TrackedLink';
import { ButtonLink } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { getContent, leadProject, resumeFor } from '@/lib/content';
import { getCopy } from '@/lib/copy';
import { firstSentence, parseFigures, shortName, subtitle, truncate } from '@/lib/format';
import { coverImage, projectSummary } from '@/lib/gallery';
import { isLang, localePath, pick } from '@/lib/i18n';
import { absoluteUrl, alternates, jsonLd } from '@/lib/seo';
import { SITE_URL } from '@/lib/site';
import type { Lang } from '@/lib/types';
import Link from 'next/link';
import { notFound } from 'next/navigation';

/** Projects shown in full on the home page: the ones with a picture. */
const STACKED = 4;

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

export default async function HomePage({ params }: PageProps<'/[lang]'>) {
  const { lang: raw } = await params;
  if (!isLang(raw)) notFound();
  const lang: Lang = raw;
  const copy = getCopy(lang);
  const content = await getContent();
  const lead = leadProject(content);
  const listed = [...content.featured, ...content.others];
  const stacked = listed
    .flatMap((project) => {
      const image = coverImage(project, lang);
      if (!image) return [];
      return [
        {
          slug: project.slug,
          href: localePath(lang, `/projets/${project.slug}`),
          name: shortName(project),
          subtitle: subtitle(project) || pick(project.sector, lang) || pick(project.domain, lang),
          summary: projectSummary(project, lang),
          image,
          figures: parseFigures(project.figures, lang).slice(0, 3),
        },
      ];
    })
    .slice(0, STACKED);
  const { header } = content;
  const resume = resumeFor(content, lang);
  const busy = header.availabilityStatus === 'busy';
  const availability = pick(header.availabilityLabel, lang) || (busy ? copy.busy : copy.available);

  // Each method step, as it happened on the lead project (its own case study).
  const examples = lead ? [lead.problem, lead.architecture, lead.solution, lead.result].map((field) => truncate(firstSentence(pick(field, lang)), 190)) : [];
  const steps = copy.method.steps.map((step, i) => ({ ...step, position: copy.method.step(i + 1, copy.method.steps.length), example: examples[i] }));

  const person = {
    '@context': 'https://schema.org',
    '@type': 'Person',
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

  return (
    <PageTransition>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(person)} />
      <Stage
        title={
          <h1 id="hero-title" className={opening.title}>
            <SplitTitle text={pick(header.tagline, lang) || pick(header.title, lang)} />
          </h1>
        }
        identity={
          <>
            <div>
              <p className={opening.name}>{header.name}</p>
              <p className={opening.role}>{pick(header.title, lang)}</p>
              <p className={opening.status}>
                <span className={opening.lamp} data-busy={busy} aria-hidden="true" />
                {availability}
              </p>
            </div>
            <div className={opening.actions}>
              {resume ? (
                <Magnetic>
                  <TrackedLink href={resume} event="cv_download" eventProps={{ from: 'hero' }} download={copy.cvFile} variant="primary">
                    <Icon name="download" data-motion="down" />
                    {copy.cv}
                  </TrackedLink>
                </Magnetic>
              ) : null}
              <Magnetic>
                <ButtonLink href={localePath(lang, '/contact')} variant="outline">
                  {copy.writeMe}
                  <Icon name="arrowRight" data-motion="right" />
                </ButtonLink>
              </Magnetic>
            </div>
          </>
        }
        methodTitle={copy.method.title}
        exampleLabel={lead ? copy.method.example(shortName(lead)) : undefined}
        steps={steps}
      />

      <Identity lang={lang} content={content} />

      <section className={`${styles.section} ${styles.flushBottom}`} data-hour="night" aria-labelledby="projects-title">
        <div className={`container ${styles.head}`}>
          <div>
            <h2 id="projects-title" className={styles.title}>
              {copy.projects.homeTitle}
            </h2>
            <p className={styles.intro}>{copy.projects.homeIntro}</p>
          </div>
          <Link className={styles.more} href={localePath(lang, '/projets')}>
            {copy.projects.all} ({listed.length})
            <Icon name="arrowRight" size={18} />
          </Link>
        </div>
        {stacked.length > 0 ? <ProjectStack projects={stacked} readLabel={copy.projects.readCase} /> : null}
      </section>

      <section className={styles.section} data-hour="dawn" aria-labelledby="career-title">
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
              <Icon name="arrowRight" size={18} />
            </Link>
          </div>
          <Timeline groups={careerGroups(lang, content, true)} />
        </div>
      </section>

      {content.testimonials.length > 0 ? (
        <section className={styles.section} data-hour="dawn" aria-labelledby="quotes-title">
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
