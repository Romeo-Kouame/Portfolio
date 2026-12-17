import styles from './Mark.module.css';

/** The site's mark: one red 2×2 brick seen from above, keyed in ink. */
export function Mark({ size = 36 }: { size?: number }) {
  return (
    <svg className={styles.mark} width={size} height={size} viewBox="0 0 40 40" aria-hidden="true" focusable="false">
      <rect x="2" y="2" width="36" height="36" rx="7" className={styles.body} />
      <rect x="2" y="31" width="36" height="7" rx="3" className={styles.side} />
      <rect x="2" y="2" width="36" height="36" rx="7" className={styles.line} />
      {[
        [13, 13],
        [27, 13],
        [13, 26],
        [27, 26],
      ].map(([cx, cy]) => (
        <g key={`${cx}-${cy}`} className={styles.stud}>
          <circle cx={cx} cy={cy + 1.6} r="5.2" className={styles.studSide} />
          <circle cx={cx} cy={cy} r="5.2" />
        </g>
      ))}
    </svg>
  );
}
