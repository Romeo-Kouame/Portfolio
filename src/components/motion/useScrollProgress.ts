'use client';

import { useEffect, useRef, type RefObject } from 'react';

/** Where `t` stands between `from` and `to`, mapped onto `a`–`b` and held at the ends. */
export function between(t: number, from: number, to: number, a: number, b: number): number {
  const k = Math.min(1, Math.max(0, (t - from) / (to - from)));
  return a + (b - a) * k;
}

/**
 * How far the page has scrolled through an element, from 0 when its top
 * reaches the top of the screen to 1 when its bottom reaches the bottom.
 * `onProgress` runs at most once a frame, and once at start. Returns the last
 * value, to read outside a scroll.
 */
export function useScrollProgress(ref: RefObject<HTMLElement | null>, onProgress: (progress: number) => void): RefObject<number> {
  const progress = useRef(0);
  const listener = useRef(onProgress);

  useEffect(() => {
    listener.current = onProgress;
  });

  useEffect(() => {
    const element = ref.current;
    if (!element) return undefined;
    let frame = 0;
    const measure = () => {
      frame = 0;
      const box = element.getBoundingClientRect();
      const range = box.height - window.innerHeight;
      progress.current = range > 0 ? Math.min(1, Math.max(0, -box.top / range)) : box.top <= 0 ? 1 : 0;
      listener.current(progress.current);
    };
    const queue = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };
    measure();
    const size = new ResizeObserver(queue);
    size.observe(element);
    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', queue);
    return () => {
      cancelAnimationFrame(frame);
      size.disconnect();
      window.removeEventListener('scroll', queue);
      window.removeEventListener('resize', queue);
    };
  }, [ref]);

  return progress;
}
