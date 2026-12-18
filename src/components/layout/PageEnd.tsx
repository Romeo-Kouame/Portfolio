'use client';

import { useEffect, useRef } from 'react';

const still = () => document.documentElement.dataset.motion === 'off' || matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Lets the reader feel the bottom of the page. The signature in the footer rises into place
 * as it comes into view; once the last pixel is reached the page says so (`html[data-end]`,
 * which lights the rail's "back to the top"); and a wheel that keeps pushing down there
 * meets a soft give in the footer, which springs back, instead of a dead stop.
 */
export function PageEnd() {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const footer = ref.current?.closest('footer');
    const root = document.documentElement;
    if (!footer) return undefined;

    footer.dataset.reveal = '';
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          footer.dataset.in = '';
          observer.disconnect();
        }
      },
      { threshold: 0.2 },
    );
    observer.observe(footer);

    let frame = 0;
    const atEnd = () => innerHeight + scrollY >= document.documentElement.scrollHeight - 2;
    const check = () => {
      frame = 0;
      root.toggleAttribute('data-end', atEnd());
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(check);
    };

    let pull = 0;
    let rest = 0;
    const onWheel = (event: WheelEvent) => {
      if (event.deltaY <= 0 || event.ctrlKey || !atEnd() || still()) return;
      pull = Math.min(28, pull + event.deltaY * 0.12);
      footer.style.setProperty('--pull', `${pull.toFixed(1)}px`);
      window.clearTimeout(rest);
      rest = window.setTimeout(() => {
        pull = 0;
        footer.style.setProperty('--pull', '0px');
      }, 140);
    };

    check();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    window.addEventListener('wheel', onWheel, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      window.removeEventListener('wheel', onWheel);
      cancelAnimationFrame(frame);
      window.clearTimeout(rest);
      root.removeAttribute('data-end');
      delete footer.dataset.reveal;
    };
  }, []);

  return <span ref={ref} hidden />;
}
