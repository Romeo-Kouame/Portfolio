import styles from './Mark.module.css';

/** The site's mark: an R built from a stem, a green bowl and a leg. */
export function Mark({ size = 36 }: { size?: number }) {
  return (
    <svg className={styles.mark} width={size} height={size} viewBox="0 0 40 40" aria-hidden="true" focusable="false">
      <rect x="7" y="5" width="8.5" height="30" rx="2.5" className={styles.stem} />
      <path d="M17.5 5h4.5a9.5 9.5 0 0 1 0 19h-4.5Z" className={styles.bowl} />
      <path d="M19.5 25.5h8l6 9.5h-8Z" className={styles.stem} />
    </svg>
  );
}
