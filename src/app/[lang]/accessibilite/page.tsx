import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import styles from '@/components/page/Accessibility.module.css';
import body from '@/components/page/Body.module.css';
import { PageHead } from '@/components/page/PageHead';
import { PageTransition } from '@/components/page/PageTransition';
import { ButtonLink } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { getCopy } from '@/lib/copy';
import { homeTrail } from '@/lib/crumbs';
import { formatDate } from '@/lib/format';
import { isLang, localePath } from '@/lib/i18n';
import { alternates } from '@/lib/seo';
import { share } from '@/lib/share';

export async function generateMetadata({ params }: PageProps<'/[lang]/accessibilite'>): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  const copy = getCopy(lang).accessibility;
  return {
    title: copy.title,
    description: copy.intro,
    alternates: alternates(lang, '/accessibilite'),
    ...(await share(lang, { title: copy.title, description: copy.intro, path: '/accessibilite', image: { page: 'accessibilite' } })),
  };
}

// The day this statement was last checked against the site: change it with each review.
const REVIEWED = '2026-12-18';

export default async function AccessibilityPage({ params }: PageProps<'/[lang]/accessibilite'>) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const copy = getCopy(lang).accessibility;
  return (
    <PageTransition>
      <PageHead crumbs={homeTrail(getCopy(lang), lang, copy.title)} title={copy.title} intro={copy.intro} />
      <div className={body.body} data-field="paper">
        <div className={`container ${styles.parts}`}>
          {copy.sections.map((section) => (
            <section key={section.title} className={styles.part}>
              <h2>{section.title}</h2>
              <ul>
                {section.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </section>
          ))}
          <section className={styles.part}>
            <h2>{copy.report}</h2>
            <div>
              <p>{copy.reportText}</p>
              <p className={styles.reviewed}>
                <time dateTime={REVIEWED}>{copy.reviewed.replace('{date}', formatDate(REVIEWED, lang))}</time>
              </p>
              <ButtonLink href={localePath(lang, '/contact')} variant="primary" className={styles.action}>
                {getCopy(lang).writeMe}
                <Icon name="arrowRight" data-motion="right" />
              </ButtonLink>
            </div>
          </section>
        </div>
      </div>
    </PageTransition>
  );
}
