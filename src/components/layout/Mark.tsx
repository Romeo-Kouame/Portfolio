import { useId } from 'react';
import styles from './Mark.module.css';

/** The site's mark: the sun over the lagoon's horizon, crossed by a wing. It sets and rises again as the page scrolls. */
export function Mark({ size = 36 }: { size?: number }) {
  const id = useId();
  return (
    <svg className={styles.mark} width={size} height={size} viewBox="0 0 40 40" aria-hidden="true" focusable="false">
      <clipPath id={id}>
        <path d="M0 0h40v27.5H0Z" />
      </clipPath>
      <g clipPath={`url(#${id})`}>
        <circle className={styles.sun} cx="20" cy="17" r="11.5" />
      </g>
      <path d="M3 30.5h34M10 35h20" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
      <path
        d="M8 15.5q4.5-5 9.4-1l1.2-2.2 1.4 1.5 1.4-1.5 1.2 2.2q4.9-4 9.4 1-3.700-.4-5 2.700-2.700-1.100-4.200 1.200L20 22l-2.800-2.600q-1.500-2.300-4.200-1.200-1.300-3.100-5-2.700Z"
        fill="currentColor"
      />
    </svg>
  );
}
