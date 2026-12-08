import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import styles from '@/components/home/Sections.module.css';
import { PageHead } from '@/components/page/PageHead';
import { getContent } from '@/lib/content';
import { getCopy } from '@/lib/copy';
import { isLang, localePath, pick } from '@/lib/i18n';
import { alternates } from '@/lib/seo';

export async function generateMetadata({ params }: PageProps<'/[lang]/outils'>): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  const copy = getCopy(lang);
  return {
    title: copy.uses.title,
    description: copy.uses.intro,
    alternates: alternates(lang, '/outils'),
    openGraph: { title: copy.uses.title, description: copy.uses.intro, url: localePath(lang, '/outils') },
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
    <>
      <PageHead title={copy.uses.title} intro={copy.uses.intro} />
      <div className="container page-body">
        {[...groups.entries()].map(([group, items]) => (
          <section key={group} className={styles.section} aria-label={group}>
            <h2 className={styles.subhead}>{group}</h2>
            <ul className={styles.ledger}>
              {items.map((item) => (
                <li key={item.id} className={styles.entry}>
                  <span className={styles.entryTitle}>{item.name}</span>
                  <span className={styles.place}>{pick(item.description, lang)}</span>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </>
  );
}
