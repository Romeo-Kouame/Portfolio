import Image from 'next/image';
import Link from 'next/link';
import { Icon, type IconName } from '@/components/ui/Icon';
import type { Content } from '@/lib/content';
import { getCopy } from '@/lib/copy';
import { localePath, pick } from '@/lib/i18n';
import { canOptimize } from '@/lib/image';
import type { Lang } from '@/lib/types';
import styles from './Identity.module.css';

const FACT_ICONS: IconName[] = ['puzzle', 'school', 'pin', 'code'];

/** Who is building: the portrait in its call-out, the description, four facts. */
export function Identity({ lang, content }: { lang: Lang; content: Content }) {
  const copy = getCopy(lang);
  const { header } = content;
  return (
    <section className={styles.identity} data-field="sky" data-studs="" data-defer="" aria-labelledby="identity-title">
      <div className={`container ${styles.grid}`}>
        {header.photoUrl ? (
          <figure className={styles.portrait}>
            <Image
              src={header.photoUrl}
              alt={header.name}
              width={806}
              height={1023}
              sizes="(max-width: 56rem) 70vw, 26rem"
              className={styles.photo}
              unoptimized={!canOptimize(header.photoUrl)}
            />
          </figure>
        ) : null}
        <div className={styles.copy}>
          <h2 id="identity-title" className={styles.title}>
            {copy.about.homeTitle}
          </h2>
          <p className={styles.text}>{pick(header.description, lang)}</p>
          <ul className={styles.facts}>
            {copy.ticker.map((item, i) => (
              <li key={item}>
                <Icon name={FACT_ICONS[i % FACT_ICONS.length]} size={26} />
                {item}
              </li>
            ))}
          </ul>
          <Link className={styles.more} href={localePath(lang, '/a-propos')}>
            {copy.about.more}
            <Icon name="arrowRight" size={20} />
          </Link>
        </div>
      </div>
    </section>
  );
}
