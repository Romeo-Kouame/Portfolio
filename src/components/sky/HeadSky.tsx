'use client';

import { useCallback } from 'react';
import type { Hour } from '@/lib/flight/skies';
import styles from './Sky.module.css';
import { SkyCanvas } from './SkyCanvas';

/** The strip of sky behind a page title: the flight follows you from page to page. */
export function HeadSky({ hour, count = 1500 }: { hour: Hour; count?: number }) {
  const state = useCallback(
    (skies: typeof import('@/lib/flight/skies')) => ({
      ...skies.skyAt(hour),
      morph: 0,
      sun3: (aspect: number): [number, number, number] => (aspect > 1 ? [aspect * 0.6, -0.05, 0.5] : [aspect * 0.5, 0.35, aspect * 0.5]),
    }),
    [hour],
  );
  return (
    <div className={`${styles.sky} ${styles.head}`} data-sun={hour} aria-hidden="true" data-print="hide">
      <span className={styles.sun} />
      <SkyCanvas count={count} band state={state} />
    </div>
  );
}
