import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { HEAD_SCENES } from '@/components/brick/scenes';
import { careerGroups } from '@/components/career/entries';
import { Timeline } from '@/components/career/Timeline';
import styles from '@/components/home/Sections.module.css';
import body from '@/components/page/Body.module.css';
import { PageHead } from '@/components/page/PageHead';
import { PageTransition } from '@/components/page/PageTransition';
import { StackBoard } from '@/components/page/StackBoard';
import { getLanguageLevelLabel } from '@/data/languageLevels';
import { getContent } from '@/lib/content';
import { getCopy } from '@/lib/copy';
import { homeTrail } from '@/lib/crumbs';
import { isLang, pick } from '@/lib/i18n';
import { externalUrl, formatMonth } from '@/lib/format';
import { alternates } from '@/lib/seo';
import { share } from '@/lib/share';

export async function generateMetadata({ params }: PageProps<'/[lang]/parcours'>): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  const copy = getCopy(lang);
  return {
    title: copy.career.title,
    description: copy.career.intro,
    alternates: alternates(lang, '/parcours'),
    ...(await share(lang, { title: copy.career.title, description: copy.career.intro, path: '/parcours', image: { page: 'parcours' } })),
  };
}

export default async function CareerPage({ params }: PageProps<'/[lang]/parcours'>) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const copy = getCopy(lang);
  const content = await getContent();

  return (
    <PageTransition>
      <PageHead
        crumbs={homeTrail(getCopy(lang), lang, copy.career.title)}
        title={copy.career.title}
        intro={pick(content.header.description, lang) || copy.career.intro}
        scene={HEAD_SCENES.career}
      />

      <div className={body.body} data-field="paper">
        <div className="container">
          <h2 className="visually-hidden">{copy.career.timeline}</h2>
          <Timeline groups={careerGroups(lang, content)} />

          {content.languages.length > 0 ? (
            <>
              <h3 className={styles.subhead}>{copy.career.languages}</h3>
              <ul className={styles.lines}>
                {content.languages.map((item) => (
                  <li key={item.id} className={styles.line}>
                    <span className={styles.lineMain}>{pick(item.name, lang)}</span>
                    <span className={styles.lineSide}>{getLanguageLevelLabel(item.level || '', lang)}</span>
                  </li>
                ))}
              </ul>
            </>
          ) : null}

          {content.certifications.length > 0 ? (
            <>
              <h3 className={styles.subhead}>{copy.career.certifications}</h3>
              <ul className={styles.lines}>
                {content.certifications.map((item) => {
                  const url = externalUrl(item.url);
                  return (
                    <li key={item.id} className={styles.line}>
                      <span className={styles.lineMain}>{pick(item.name, lang)}</span>
                      <span className={styles.lineSide}>
                        {[item.issuer, formatMonth(item.date, lang, copy.career.present)].filter(Boolean).join(', ')}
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
      </div>

      <section id="stack" className={styles.section} data-field="blue" data-studs="" aria-labelledby="stack-title">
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
    </PageTransition>
  );
}
