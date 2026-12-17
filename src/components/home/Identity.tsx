import Image from 'next/image';
import Link from 'next/link';
import { RevealText } from '@/components/motion/RevealText';
import { Icon } from '@/components/ui/Icon';
import type { Content } from '@/lib/content';
import { getCopy } from '@/lib/copy';
import { localePath, pick } from '@/lib/i18n';
import { canOptimize } from '@/lib/image';
import type { Lang } from '@/lib/types';
import styles from './Identity.module.css';

/** Who is speaking: the description read word by word, the face in the moon. */
export function Identity({ lang, content }: { lang: Lang; content: Content }) {
  const copy = getCopy(lang);
  const { header } = content;
  return (
    <section className={styles.identity} data-hour="night" aria-labelledby="identity-title">
      <div className={`container ${styles.grid}`}>
        <div>
          <h2 id="identity-title" className="visually-hidden">
            {copy.about.homeTitle}
          </h2>
          <RevealText text={pick(header.description, lang)} className={styles.text} />
          <ul className={styles.facts}>
            {copy.ticker.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          <Link className={styles.more} href={localePath(lang, '/a-propos')}>
            {copy.about.more}
            <Icon name="arrowRight" size={18} />
          </Link>
        </div>
        {header.photoUrl ? (
          <div className={styles.disc}>
            <Image
              src={header.photoUrl}
              alt={header.name}
              width={806}
              height={1023}
              sizes="(max-width: 56rem) 80vw, 34rem"
              className={styles.photo}
              unoptimized={!canOptimize(header.photoUrl)}
            />
          </div>
        ) : null}
      </div>
    </section>
  );
}
