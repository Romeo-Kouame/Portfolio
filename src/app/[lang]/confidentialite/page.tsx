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

// The day this notice was last checked against what the site really does.
const REVIEWED = '2026-12-18';

export async function generateMetadata({ params }: PageProps<'/[lang]/confidentialite'>): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  const copy = getCopy(lang).privacyPage;
  return {
    title: copy.title,
    description: copy.intro,
    alternates: alternates(lang, '/confidentialite'),
    ...(await share(lang, { title: copy.title, description: copy.intro, path: '/confidentialite', image: { page: 'confidentialite' } })),
  };
}

export default async function PrivacyPage({ params }: PageProps<'/[lang]/confidentialite'>) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const all = getCopy(lang);
  const copy = all.privacyPage;
  return (
    <PageTransition>
      <PageHead crumbs={homeTrail(all, lang, copy.title)} title={copy.title} intro={copy.intro} />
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
            <h2>{copy.ask}</h2>
            <div>
              <ButtonLink href={localePath(lang, '/contact')} variant="primary" className={styles.action}>
                {all.writeMe}
                <Icon name="arrowRight" data-motion="right" />
              </ButtonLink>
              <p className={styles.reviewed}>
                <time dateTime={REVIEWED}>{all.accessibility.reviewed.replace('{date}', formatDate(REVIEWED, lang))}</time>
              </p>
            </div>
          </section>
        </div>
      </div>
    </PageTransition>
  );
}
