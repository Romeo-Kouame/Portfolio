import type { CSSProperties } from 'react';
import styles from './TechMarquee.module.css';

/** The technologies drifting slowly across a band; still, and simply wrapped, without motion. */
export function TechMarquee({ names, label }: { names: string[]; label: string }) {
  return (
    <div className={styles.band} data-hour="night" style={{ '--n': names.length } as CSSProperties}>
      <div className={styles.track}>
        <ul className={styles.list} aria-label={label}>
          {names.map((name) => (
            <li key={name}>{name}</li>
          ))}
        </ul>
        {/* The same names again, so the loop never shows a gap. */}
        <ul className={`${styles.list} ${styles.again}`} aria-hidden="true">
          {names.map((name) => (
            <li key={name}>{name}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}
