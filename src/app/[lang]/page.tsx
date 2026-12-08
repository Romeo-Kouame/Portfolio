import type { Metadata } from 'next';
import { Channels } from '@/components/contact/Channels';
import { Hero } from '@/components/home/Hero';
import { Method } from '@/components/home/Method';
import styles from '@/components/home/Sections.module.css';
import { EducationLedger, ExperienceLedger } from '@/components/home/Statement';
import { Ticker } from '@/components/home/Ticker';
import { Magnetic } from '@/components/motion/Magnetic';
import { RevealText } from '@/components/motion/RevealText';
import { ProjectReceipt } from '@/components/project/ProjectReceipt';
import { Receipt, ReceiptRule } from '@/components/receipt/Receipt';
import { ButtonLink } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { TrackedLink } from '@/components/site/TrackedLink';
import { getContent, leadProject, resumeFor } from '@/lib/content';
import { getCopy } from '@/lib/copy';
import { firstSentence, shortName } from '@/lib/format';
import { isLang, localePath, pick } from '@/lib/i18n';
import { absoluteUrl, alternates, jsonLd } from '@/lib/seo';
import { SITE_URL } from '@/lib/site';
import type { Lang } from '@/lib/types';
import Link from 'next/link';
import { notFound } from 'next/navigation';

const TILTS = [-1.2, 0.9, -0.6, 1.3];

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
  const wall = listed.filter((project) => project.id !== lead?.id).slice(0, 4);
  const { header } = content;
  const resume = resumeFor(content, lang);

  // Each method step, as it happened on the lead project (its own case study).
  const examples = lead
    ? {
        project: shortName(lead),
        lines: [lead.problem, lead.architecture, lead.solution, lead.result].map((field) => firstSentence(pick(field, lang))),
      }
    : undefined;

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
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(person)} />
      <Hero lang={lang} content={content} lead={lead} />
      <Ticker items={copy.ticker} label={copy.meta.description} />
      <Method lang={lang} examples={examples} />

      <section className={styles.section} aria-labelledby="projects-title">
        <div className="container">
          <div className={styles.head}>
            <div>
              <h2 id="projects-title" className={styles.title}>
                {copy.projects.homeTitle}
              </h2>
              <RevealText text={copy.projects.intro} className={styles.intro} />
            </div>
            <Link className={styles.more} href={localePath(lang, '/projets')}>
              {copy.projects.all} ({listed.length})
              <Icon name="arrowRight" size={18} />
            </Link>
          </div>
          <div className={styles.wall}>
            {wall.map((project, i) => (
              <ProjectReceipt key={project.slug} project={project} lang={lang} tilt={TILTS[i % TILTS.length]} />
            ))}
          </div>
        </div>
      </section>

      <section className={`${styles.section} ${styles.deep}`} aria-labelledby="career-title">
        <div className="container">
          <div className={styles.head}>
            <div>
              <h2 id="career-title" className={styles.title}>
                {copy.career.homeTitle}
              </h2>
              <RevealText text={copy.career.homeIntro} className={styles.intro} />
            </div>
            <Link className={styles.more} href={localePath(lang, '/parcours')}>
              {copy.career.full}
              <Icon name="arrowRight" size={18} />
            </Link>
          </div>
          <ExperienceLedger lang={lang} content={content} />
          <h3 className={styles.subhead}>{copy.career.education}</h3>
          <EducationLedger lang={lang} content={content} limit={2} />
        </div>
      </section>

      {content.testimonials.length > 0 ? (
        <section className={styles.section} aria-labelledby="quotes-title">
          <div className="container">
            <h2 id="quotes-title" className={`${styles.title} ${styles.head}`}>
              {copy.testimonials}
            </h2>
            <div className={styles.quotes}>
              {content.testimonials.map((item) => (
                <Receipt as="figure" key={item.id} className={styles.quoteCard}>
                  <blockquote className={styles.quote}>{pick(item.quote, lang)}</blockquote>
                  <figcaption className={styles.quoteBy}>
                    {item.name}
                    {item.role ? `, ${pick(item.role, lang)}` : ''}
                  </figcaption>
                </Receipt>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      <section className={styles.section} aria-labelledby="close-title">
        <div className={`container ${styles.close}`}>
          <div>
            <h2 id="close-title" className={styles.bigTitle}>
              {copy.contact.homeTitle}
            </h2>
            <RevealText text={copy.contact.homeText} className={styles.intro} />
            <div className={styles.actions}>
              {resume ? (
                <Magnetic>
                  <TrackedLink href={resume} event="cv_download" eventProps={{ from: 'closing' }} download={copy.cvFile} variant="primary">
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
          </div>
          <Receipt>
            <h3 className={styles.channelsTitle}>{copy.contact.channels}</h3>
            <ReceiptRule />
            <Channels lang={lang} content={content} />
          </Receipt>
        </div>
      </section>
    </>
  );
}
