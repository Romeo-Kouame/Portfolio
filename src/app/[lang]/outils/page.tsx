import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { HEAD_SCENES } from '@/components/brick/scenes';
import styles from '@/components/home/Sections.module.css';
import body from '@/components/page/Body.module.css';
import { PageHead } from '@/components/page/PageHead';
import { PageTransition } from '@/components/page/PageTransition';
import { getContent } from '@/lib/content';
import { getCopy } from '@/lib/copy';
import { homeTrail } from '@/lib/crumbs';
import { isLang, pick } from '@/lib/i18n';
import { alternates } from '@/lib/seo';
import { share } from '@/lib/share';

export async function generateMetadata({ params }: PageProps<'/[lang]/outils'>): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  const copy = getCopy(lang);
  return {
    title: copy.uses.title,
    description: copy.uses.intro,
    alternates: alternates(lang, '/outils'),
    ...(await share(lang, { title: copy.uses.title, description: copy.uses.intro, path: '/outils', image: { page: 'outils' } })),
  };
}

/** Hardware and software, grouped; the page only exists once something is listed. */
export default async function UsesPage({ params }: PageProps<'/[lang]/outils'>) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const copy = getCopy(lang);
  const { uses } = await getContent();
  if (uses.length === 0) notFound();

  const groups = new Map<string, typeof uses>();
  for (const item of uses) {
    const key = pick(item.category, lang) || '—';
    groups.set(key, [...(groups.get(key) || []), item]);
  }

  return (
    <PageTransition>
      <PageHead crumbs={homeTrail(getCopy(lang), lang, copy.uses.title)} title={copy.uses.title} intro={copy.uses.intro} scene={HEAD_SCENES.tools} />
      <div className={body.body} data-field="paper">
        <div className="container">
          {[...groups.entries()].map(([group, items]) => (
            <section key={group} aria-label={group}>
              <h2 className={styles.subhead}>{group}</h2>
              <ul className={styles.lines}>
                {items.map((item) => (
                  <li key={item.id} className={styles.line}>
                    <span className={styles.lineMain}>{item.name}</span>
                    <span className={styles.lineSide}>{pick(item.description, lang)}</span>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </div>
    </PageTransition>
  );
}
