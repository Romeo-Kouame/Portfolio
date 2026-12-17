'use client';

import { useEffect, useState } from 'react';

interface Under {
  hour: string;
  /** Over the pinned scene, or at the top of a sky, the header stays transparent. */
  overSky: boolean;
}

// The hour each page opens in, so the first paint already has the right colours.
// At build time French pages are known by their internal /fr address.
function openingHour(pathname: string): string {
  const page = pathname.replace(/^\/(fr|en)(?=\/|$)/, '').split('/')[1] || '';
  const hours: Record<string, string> = { '': 'dusk', 'a-propos': 'dusk', parcours: 'dawn', outils: 'dawn', cv: 'dawn', contact: 'sunrise' };
  return hours[page] ?? 'night';
}

/** The hour of the section passing under the header, so the header can take its colours. */
export function useHour(pathname: string): Under {
  const [under, setUnder] = useState<Under>(() => ({ hour: openingHour(pathname), overSky: true }));

  useEffect(() => {
    let frame = 0;
    let timer = 0;
    const read = () => {
      frame = 0;
      // Sections stick and overlap, so ask what is actually painted just below the bar.
      const bar = document.querySelector<HTMLElement>('body > header');
      const y = (bar?.getBoundingClientRect().bottom ?? 68) + 2;
      const hit = document.elementsFromPoint(window.innerWidth / 2, y).find((el) => !bar?.contains(el));
      const section = hit?.closest<HTMLElement>("[data-sky='pinned']") ?? hit?.closest<HTMLElement>('[data-hour]');
      const hour = section?.dataset.hour || 'dusk';
      const sky = section?.dataset.sky;
      const overSky = sky === 'pinned' || (sky !== undefined && window.scrollY < 24);
      setUnder((old) => (old.hour === hour && old.overSky === overSky ? old : { hour, overSky }));
    };
    const ask = () => {
      if (!frame) frame = requestAnimationFrame(read);
      // Once more after the section itself has had time to change hour.
      window.clearTimeout(timer);
      timer = window.setTimeout(read, 140);
    };
    ask();
    window.addEventListener('scroll', ask, { passive: true });
    window.addEventListener('resize', ask);
    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(timer);
      window.removeEventListener('scroll', ask);
      window.removeEventListener('resize', ask);
    };
  }, [pathname]);

  return under;
}
