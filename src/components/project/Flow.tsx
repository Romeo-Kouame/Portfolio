import type { CSSProperties } from 'react';
import styles from './Flow.module.css';

/** A process printed as the lines of a receipt: step code, step, tick. */
export function Flow({ steps }: { steps: string[] }) {
  return (
    <ol className={styles.flow}>
      {steps.map((step, i) => (
        <li key={step} className={styles.item} style={{ '--i': i } as CSSProperties}>
          <span className={styles.code} aria-hidden="true">
            {String(i + 1).padStart(2, '0')}
          </span>
          <span className={styles.text}>{step}</span>
          <span className={styles.leader} aria-hidden="true" />
          <span className={styles.tick} aria-hidden="true">
            ✓
          </span>
        </li>
      ))}
    </ol>
  );
}
