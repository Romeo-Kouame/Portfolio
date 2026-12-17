'use client';

import { useEffect, useRef } from 'react';
import { useMotionAllowed } from '@/components/motion/useMotionAllowed';
import type { FlightState } from '@/lib/flight/engine';
import styles from './Sky.module.css';

type Skies = typeof import('@/lib/flight/skies');

interface Props {
  /** Bats on a wide screen; small screens get under half. */
  count: number;
  /** Behind a page title, the flight keeps to the right of the text. */
  band?: boolean;
  /** Read every frame. */
  state: (skies: Skies) => FlightState;
}

/**
 * The live sky behind a section. It loads after the page is readable, stops
 * when out of sight, and holds a single still picture when motion is off.
 * Without WebGL the CSS sky underneath simply stays.
 */
export function SkyCanvas({ count, band = false, state }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  const stateRef = useRef(state);
  const allowed = useMotionAllowed();
  const allowedRef = useRef(allowed);
  const refresh = useRef<() => void>(() => undefined);

  useEffect(() => {
    stateRef.current = state;
    allowedRef.current = allowed;
    refresh.current();
  }, [state, allowed]);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return undefined;
    let cancelled = false;
    let started = false;
    let visible = false;
    const cleanup: (() => void)[] = [];

    const start = async () => {
      const [{ createFlight }, skies] = await Promise.all([import('@/lib/flight/engine'), import('@/lib/flight/skies')]);
      if (cancelled) return;
      const small = window.innerWidth < 800;
      const engine = createFlight(canvas, { count: small ? Math.round(count * 0.42) : count, band, state: () => stateRef.current(skies) });
      if (!engine) return;

      const update = () => {
        const run = allowedRef.current && visible && !document.hidden;
        engine.setRunning(run);
        if (!run) engine.draw();
      };
      refresh.current = update;
      update();
      canvas.dataset.ready = '';

      const size = new ResizeObserver(() => engine.resize());
      size.observe(canvas);
      const theme = new MutationObserver(update);
      theme.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

      const at = (event: PointerEvent): [number, number] => {
        const box = canvas.getBoundingClientRect();
        return [((event.clientX - box.left) / box.width) * 2 - 1, 1 - ((event.clientY - box.top) / box.height) * 2];
      };
      const onMove = (event: PointerEvent) => {
        if (visible && event.pointerType === 'mouse') engine.pointer(...at(event));
      };
      const onDown = (event: PointerEvent) => {
        if (visible) engine.startle(...at(event));
      };
      const root = document.documentElement;
      document.addEventListener('visibilitychange', update);
      window.addEventListener('pointermove', onMove, { passive: true });
      window.addEventListener('pointerdown', onDown, { passive: true });
      root.addEventListener('pointerleave', engine.leave);
      cleanup.push(() => {
        size.disconnect();
        theme.disconnect();
        document.removeEventListener('visibilitychange', update);
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerdown', onDown);
        root.removeEventListener('pointerleave', engine.leave);
        refresh.current = () => undefined;
        engine.destroy();
      });
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible && !started) {
          started = true;
          void start().catch(() => undefined);
        }
        refresh.current();
      },
      { rootMargin: '15% 0px' },
    );
    observer.observe(canvas);
    return () => {
      cancelled = true;
      observer.disconnect();
      cleanup.forEach((undo) => undo());
    };
  }, [count, band]);

  return <canvas ref={ref} className={styles.canvas} aria-hidden="true" />;
}
