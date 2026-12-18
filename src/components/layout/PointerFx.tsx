'use client';

import { useEffect } from 'react';

const calm = () => document.documentElement.dataset.motion === 'off' || matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Small answers to a mouse, from one listener for the whole page. The portrait drifts
 * against the pointer (`--px`, `--py` on #card); an element marked `data-magnet` leans
 * towards it (`--mx`, `--my`); one marked `data-tilt` tips a few degrees (`--rx`, `--ry`).
 * The styles use these values; touch screens and reduced motion never set them.
 */
export function PointerFx() {
  useEffect(() => {
    if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return undefined;
    let frame = 0;
    let last: PointerEvent | null = null;
    const held: { card: HTMLElement | null; magnet: HTMLElement | null; tilt: HTMLElement | null } = { card: null, magnet: null, tilt: null };

    const release = (key: keyof typeof held, props: string[]) => {
      const element = held[key];
      if (!element) return;
      for (const prop of props) element.style.removeProperty(prop);
      held[key] = null;
    };

    const update = () => {
      frame = 0;
      const event = last;
      if (!event || calm()) return;
      const target = event.target instanceof Element ? event.target : null;
      const share = (element: HTMLElement) => {
        const box = element.getBoundingClientRect();
        return { x: ((event.clientX - box.left) / box.width) * 2 - 1, y: ((event.clientY - box.top) / box.height) * 2 - 1 };
      };

      const card = target?.closest<HTMLElement>('#card') ?? null;
      if (card !== held.card) release('card', ['--px', '--py']);
      if (card) {
        const { x, y } = share(card);
        card.style.setProperty('--px', x.toFixed(3));
        card.style.setProperty('--py', y.toFixed(3));
        held.card = card;
      }

      const magnet = target?.closest<HTMLElement>('[data-magnet]') ?? null;
      if (magnet !== held.magnet) release('magnet', ['--mx', '--my']);
      if (magnet) {
        const { x, y } = share(magnet);
        magnet.style.setProperty('--mx', `${(x * 6).toFixed(1)}px`);
        magnet.style.setProperty('--my', `${(y * 5).toFixed(1)}px`);
        held.magnet = magnet;
      }

      const tilt = target?.closest<HTMLElement>('[data-tilt]') ?? null;
      if (tilt !== held.tilt) release('tilt', ['--rx', '--ry']);
      if (tilt) {
        const { x, y } = share(tilt);
        tilt.style.setProperty('--rx', `${(-y * 3).toFixed(2)}deg`);
        tilt.style.setProperty('--ry', `${(x * 4).toFixed(2)}deg`);
        held.tilt = tilt;
      }
    };

    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return;
      last = event;
      if (!frame) frame = requestAnimationFrame(update);
    };
    const onLeave = () => {
      release('card', ['--px', '--py']);
      release('magnet', ['--mx', '--my']);
      release('tilt', ['--rx', '--ry']);
    };

    document.addEventListener('pointermove', onMove, { passive: true });
    document.documentElement.addEventListener('pointerleave', onLeave);
    return () => {
      document.removeEventListener('pointermove', onMove);
      document.documentElement.removeEventListener('pointerleave', onLeave);
      cancelAnimationFrame(frame);
      onLeave();
    };
  }, []);

  return null;
}
