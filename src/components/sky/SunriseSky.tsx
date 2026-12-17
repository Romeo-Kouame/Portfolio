'use client';

import { useCallback, useRef } from 'react';
import { useMotionAllowed } from '@/components/motion/useMotionAllowed';
import styles from './Sky.module.css';
import { SkyCanvas } from './SkyCanvas';
import { Skyline } from './Skyline';

/** The last sky of the page: scrolling brings the sun up over the Plateau. */
export function SunriseSky() {
  const ref = useRef<HTMLDivElement>(null);
  const allowed = useMotionAllowed();
  const state = useCallback(
    (skies: typeof import('@/lib/flight/skies')) => {
      const box = ref.current?.getBoundingClientRect();
      // 0 when the section enters from below, 1 when its end is on screen.
      const p = allowed && box ? Math.min(1, Math.max(0, (window.innerHeight - box.top) / box.height)) : 1;
      return {
        ...skies.skyAt('sunrise'),
        morph: 0,
        sun3: (aspect: number): [number, number, number] =>
          aspect > 1 ? [aspect * 0.52, -1.35 + 1.15 * p, 0.46] : [aspect * 0.32, -1.1 + 0.75 * p, aspect * 0.55],
      };
    },
    [allowed],
  );
  return (
    <div ref={ref} className={`${styles.sky} ${styles.sunrise}`} data-sun="sunrise" aria-hidden="true">
      <span className={styles.sun} />
      <SkyCanvas count={1800} band state={state} />
      <div className={styles.horizon}>
        <Skyline className={styles.horizonLine} />
      </div>
    </div>
  );
}
