'use client';

import { useEffect, useRef } from 'react';
import { useMotionAllowed } from '@/components/motion/useMotionAllowed';
import type { Flight, FlightState } from '@/lib/flight/engine';
import type { RemoteFlight } from '@/lib/flight/remote';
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

const IDLE_MS = 60_000;

/** The visitor asked the browser to spare their data plan. */
function savesData(): boolean {
  return Boolean((navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData);
}

/** Once the page has nothing more urgent to do. Returns a way to call it off. */
function whenIdle(task: () => void): () => void {
  if (typeof window.requestIdleCallback === 'function') {
    const id = window.requestIdleCallback(task, { timeout: 2000 });
    return () => window.cancelIdleCallback(id);
  }
  const id = window.setTimeout(task, 300);
  return () => window.clearTimeout(id);
}

/** After the page has loaded, then once it is idle: the words come first, the sky after. */
function afterLoad(task: () => void): () => void {
  let cancel: () => void = () => undefined;
  const go = () => {
    cancel = whenIdle(task);
  };
  if (document.readyState === 'complete') go();
  else {
    window.addEventListener('load', go, { once: true });
    cancel = () => window.removeEventListener('load', go);
  }
  return () => cancel();
}

/**
 * The live sky behind a section. It loads after the page is readable, stops
 * when out of sight, while someone types or after a minute without a sign of
 * life, and holds a still picture when motion is off, when data is
 * being saved or when the machine can't follow.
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
      const { canDrawAside, remoteFlight, skies } = await import('@/lib/flight/live');
      if (cancelled) return;
      const small = window.innerWidth < 800;
      // A phone, or a computer with few cores: fewer bats and fewer pixels from the start.
      const modest = small || (navigator.hardwareConcurrency || 8) <= 4;
      let still = savesData();
      let typing = false;
      let idle = false;
      let asleep = 0;
      let flight: Flight | null = null;
      // Drawn by a worker where the browser allows it: the page's thread stays free.
      const aside = canDrawAside(canvas);
      let remote: RemoteFlight | null = null;

      const update = () => {
        if (!flight) return;
        const run = allowedRef.current && !still && !typing && !idle && visible && !document.hidden;
        flight.setRunning(run);
        if (!run) flight.draw();
      };
      const ready = (made: Flight) => {
        flight = made;
        if (flight.software) still = true;
        update();
        canvas.dataset.ready = '';
      };
      const open = async () => {
        const options = {
          count: Math.round(count * (small ? 0.35 : modest ? 0.7 : 1)),
          band,
          fps: small ? 30 : undefined,
          lowPower: modest,
          state: () => stateRef.current(skies),
          onGiveUp: () => {
            still = true;
          },
        };
        const made = aside
          ? (remote = await remoteFlight(canvas, {
              ...options,
              onLost: () => {
                flight = null;
                delete canvas.dataset.ready;
              },
              onRestored: () => {
                if (remote) ready(remote);
              },
            }))
          : await (await import('@/lib/flight/engine')).createFlight(canvas, options);
        if (!made) return false;
        if (cancelled) {
          made.destroy();
          return false;
        }
        ready(made);
        return true;
      };
      if (!(await open())) return;
      refresh.current = update;
      const onRestored = () => void (aside ? undefined : open());

      // Someone who stops moving for a minute is reading, or gone.
      const awake = () => {
        window.clearTimeout(asleep);
        asleep = window.setTimeout(() => {
          idle = true;
          update();
        }, IDLE_MS);
        if (idle) {
          idle = false;
          update();
        }
      };
      awake();

      // Held still, the picture follows the scroll: the scene tells its story
      // frame by frame, and nothing is drawn in between.
      let queued = 0;
      // A worker hears where the scroll stands once a frame.
      const onScroll = () => {
        awake();
        if (!visible || queued) return;
        if (still) {
          queued = requestAnimationFrame(() => {
            queued = requestAnimationFrame(() => {
              queued = 0;
              flight?.draw();
            });
          });
        } else if (flight && remote) {
          queued = requestAnimationFrame(() => {
            queued = 0;
            if (flight) remote?.sync();
          });
        }
      };

      // While a field is being filled, the page belongs to the visitor.
      const onFocus = () => {
        const field = document.activeElement;
        const next = Boolean(field && /^(INPUT|TEXTAREA|SELECT)$/.test(field.tagName));
        if (next === typing) return;
        typing = next;
        update();
      };
      const onBlur = () => window.setTimeout(onFocus, 0);

      // The browser may take the graphics card back; the CSS sky covers the gap.
      const onLost = (event: Event) => {
        event.preventDefault();
        flight?.setRunning(false);
        flight = null;
        delete canvas.dataset.ready;
      };

      const size = new ResizeObserver(() => flight?.resize());
      size.observe(canvas);
      const theme = new MutationObserver(update);
      theme.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

      const at = (event: PointerEvent): [number, number] => {
        const box = canvas.getBoundingClientRect();
        return [((event.clientX - box.left) / box.width) * 2 - 1, 1 - ((event.clientY - box.top) / box.height) * 2];
      };
      const onMove = (event: PointerEvent) => {
        awake();
        if (visible && event.pointerType === 'mouse') flight?.pointer(...at(event));
      };
      const onDown = (event: PointerEvent) => {
        awake();
        if (visible) flight?.startle(...at(event));
      };
      const onLeave = () => flight?.leave();
      const root = document.documentElement;
      document.addEventListener('visibilitychange', update);
      document.addEventListener('focusin', onFocus);
      document.addEventListener('focusout', onBlur);
      window.addEventListener('scroll', onScroll, { passive: true });
      window.addEventListener('keydown', awake);
      window.addEventListener('pointermove', onMove, { passive: true });
      window.addEventListener('pointerdown', onDown, { passive: true });
      root.addEventListener('pointerleave', onLeave);
      canvas.addEventListener('webglcontextlost', onLost);
      canvas.addEventListener('webglcontextrestored', onRestored);
      cleanup.push(() => {
        window.clearTimeout(asleep);
        size.disconnect();
        theme.disconnect();
        document.removeEventListener('visibilitychange', update);
        document.removeEventListener('focusin', onFocus);
        document.removeEventListener('focusout', onBlur);
        window.removeEventListener('scroll', onScroll);
        cancelAnimationFrame(queued);
        window.removeEventListener('keydown', awake);
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerdown', onDown);
        root.removeEventListener('pointerleave', onLeave);
        canvas.removeEventListener('webglcontextlost', onLost);
        canvas.removeEventListener('webglcontextrestored', onRestored);
        refresh.current = () => undefined;
        (remote ?? flight)?.destroy();
        flight = null;
      });
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible && !started) {
          started = true;
          cleanup.push(afterLoad(() => void start().catch(() => undefined)));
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
