import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import styles from '@/components/home/Sections.module.css';
import { EducationLedger, ExperienceLedger } from '@/components/home/Statement';
import { PageHead } from '@/components/page/PageHead';
import { StackBoard } from '@/components/page/StackBoard';
import { getLanguageLevelLabel } from '@/data/languageLevels';
import { getContent } from '@/lib/content';
import { getCopy } from '@/lib/copy';
import { isLang, localePath, pick } from '@/lib/i18n';
import { externalUrl, formatMonth } from '@/lib/format';
import { alternates } from '@/lib/seo';

export async function generateMetadata({ params }: PageProps<'/[lang]/parcours'>): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  const copy = getCopy(lang);
  return {
    title: copy.career.title,
    description: copy.career.intro,
    alternates: alternates(lang, '/parcours'),
    openGraph: {
      title: copy.career.title,
      description: copy.career.intro,
      url: localePath(lang, '/parcours'),
      images: [{ url: `/og?lang=${lang}&page=parcours`, width: 1200, height: 630 }],
    },
  };
}

export default async function CareerPage({ params }: PageProps<'/[lang]/parcours'>) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const copy = getCopy(lang);
  const content = await getContent();

  return (
    <>
      <PageHead title={copy.career.title} intro={pick(content.header.description, lang) || copy.career.intro} />

      <section className={`container ${styles.section} ${styles.flushTop}`} aria-labelledby="experiences-title">
        <h2 id="experiences-title" className={`${styles.title} ${styles.head}`}>
          {copy.career.experiences}
        </h2>
        <ExperienceLedger lang={lang} content={content} detailed />
      </section>

      <section className={`${styles.section} ${styles.deep}`} aria-labelledby="education-title">
        <div className="container">
          <h2 id="education-title" className={`${styles.title} ${styles.head}`}>
            {copy.career.education}
          </h2>
          <EducationLedger lang={lang} content={content} />

          {content.languages.length > 0 ? (
            <>
              <h3 className={styles.subhead}>{copy.career.languages}</h3>
              <ul className={styles.ledger}>
                {content.languages.map((item) => (
                  <li key={item.id} className={styles.entry}>
                    <span className={styles.period}>{getLanguageLevelLabel(item.level || '', lang)}</span>
                    <span className={styles.entryTitle}>{pick(item.name, lang)}</span>
                  </li>
                ))}
              </ul>
            </>
          ) : null}

          {content.certifications.length > 0 ? (
            <>
              <h3 className={styles.subhead}>{copy.career.certifications}</h3>
              <ul className={styles.ledger}>
                {content.certifications.map((item) => {
                  const url = externalUrl(item.url);
                  return (
                    <li key={item.id} className={styles.entry}>
                      <span className={styles.period}>{formatMonth(item.date, lang, copy.career.present)}</span>
                      <span className={styles.entryTitle}>{pick(item.name, lang)}</span>
                      <span className={styles.place}>
                        {item.issuer}
                        {url ? (
                          <>
                            {' · '}
                            <a href={url} target="_blank" rel="noopener noreferrer">
                              {copy.career.verify}
                            </a>
                          </>
                        ) : null}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </>
          ) : null}
        </div>
      </section>

      <section id="stack" className={styles.section} aria-labelledby="stack-title">
        <div className="container">
          <div className={styles.head}>
            <div>
              <h2 id="stack-title" className={styles.title}>
                {copy.career.stack}
              </h2>
              <p className={styles.intro}>{copy.career.stackIntro}</p>
            </div>
          </div>
          <StackBoard lang={lang} content={content} />
        </div>
      </section>
    </>
  );
}
