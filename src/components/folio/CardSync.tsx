'use client';

import { useEffect, useRef } from 'react';

/**
 * While the list of projects crosses the middle of the screen (wide screens
 * only), the portrait card shows the sheet of the project nearest to that
 * middle; elsewhere it shows the portrait. Scroll work runs only meanwhile.
 */
export function CardSync() {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const card = ref.current?.closest<HTMLElement>('aside');
    const list = document.querySelector<HTMLElement>('[data-work-list]');
    if (!card || !list) return undefined;
    const items = [...list.querySelectorAll<HTMLElement>('[data-work]')];
    const panes = [...card.querySelectorAll<HTMLElement>('[data-pane]')];
    if (!items.length || !panes.length) return undefined;
    const wide = matchMedia('(min-width: 64rem)');
    // The sheets and their pictures wait for the first scroll: the first screen loads the portrait alone.
    const arm = () => {
      card.dataset.armed = '';
    };
    if (window.scrollY > 0) arm();
    else window.addEventListener('scroll', arm, { once: true, passive: true });
    let current = -1;
    let inBand = false;
    let frame = 0;

    const show = (index: number) => {
      if (index === current) return;
      current = index;
      if (index < 0) delete card.dataset.mode;
      else card.dataset.mode = 'work';
      panes.forEach((pane, i) => pane.toggleAttribute('data-on', i === index));
    };

    const update = () => {
      frame = 0;
      if (!wide.matches || !inBand) {
        show(-1);
        return;
      }
      const middle = window.innerHeight / 2;
      let best = 0;
      let distance = Infinity;
      items.forEach((item, i) => {
        const box = item.getBoundingClientRect();
        const d = box.top > middle ? box.top - middle : box.bottom < middle ? middle - box.bottom : 0;
        if (d < distance) {
          distance = d;
          best = i;
        }
      });
      show(best);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        inBand = entry.isIntersecting;
        if (inBand) window.addEventListener('scroll', onScroll, { passive: true });
        else window.removeEventListener('scroll', onScroll);
        update();
      },
      { rootMargin: '-45% 0px -45% 0px' },
    );
    observer.observe(list);
    wide.addEventListener('change', update);
    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', arm);
      window.removeEventListener('scroll', onScroll);
      wide.removeEventListener('change', update);
      cancelAnimationFrame(frame);
    };
  }, []);

  return <span ref={ref} hidden />;
}
