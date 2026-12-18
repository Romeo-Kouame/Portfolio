import type { CSSProperties } from 'react';
import styles from './Flow.module.css';

/** A process as a flight path: the line is drawn, stop after stop, while the list scrolls by. */
export function Flow({ steps }: { steps: string[] }) {
  return (
    <ol className={styles.flow} style={{ '--n': steps.length } as CSSProperties}>
      {steps.map((step, i) => (
        <li key={step} className={styles.item} style={{ '--i': i } as CSSProperties}>
          {step}
        </li>
      ))}
    </ol>
  );
}
