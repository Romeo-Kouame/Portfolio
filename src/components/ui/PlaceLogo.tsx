import type { PlaceMark } from '@/lib/logos';
import styles from './PlaceLogo.module.css';

/** The logo of a school or company on white paper, as its owner drew it; its letters when there is none. */
export function PlaceLogo({ mark }: { mark: PlaceMark }) {
  if (mark.logos.length === 0) {
    return (
      <span className={styles.letters} aria-hidden="true">
        {mark.letters}
      </span>
    );
  }
  return (
    <span className={styles.logos}>
      {mark.logos.map((logo) => (
        <span key={logo.src} className={styles.paper} data-crest={logo.crest}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={logo.src} alt={logo.alt} width={logo.width} height={logo.height} loading="lazy" decoding="async" />
        </span>
      ))}
    </span>
  );
}
