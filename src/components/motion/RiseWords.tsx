import type { CSSProperties } from 'react';
import styles from './motion.module.css';

/** A section title whose words rise out of their line, one after another, as it scrolls into view. */
export function RiseWords({ text }: { text: string }) {
  const words = text.split(/\s+/).filter(Boolean);
  return (
    <>
      <span className="visually-hidden">{text}</span>
      <span className={styles.rise} aria-hidden="true">
        {words.map((word, i) => (
          <span key={`${word}-${i}`}>
            <span className={styles.riseWord}>
              <span className={styles.riseInner} style={{ '--i': Math.min(i, 8) } as CSSProperties}>
                {word}
              </span>
            </span>
            {i < words.length - 1 ? ' ' : null}
          </span>
        ))}
      </span>
    </>
  );
}
