'use client';

import { useEffect, useRef } from 'react';
import { SILK_SCALE, type FromSilk, type ToSilk } from './silkShader';
import styles from './Silk.module.css';

const reduced = () => document.documentElement.dataset.motion === 'off' || matchMedia('(prefers-reduced-motion: reduce)').matches;
const light = () => document.documentElement.dataset.theme === 'light';
// A modest device holds the folds still: the silk is there, without a frame to draw every 33 ms.
const modest = () => {
  const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory;
  return (memory !== undefined && memory <= 2) || (navigator.hardwareConcurrency || 4) <= 2;
};
const size = () => ({ width: Math.max(1, Math.round(innerWidth / SILK_SCALE)), height: Math.max(1, Math.round(innerHeight / SILK_SCALE)) });

/**
 * Grey silk folding slowly behind the whole site, as on a film. It is drawn by its own
 * thread once the page has loaded, so it never holds up reading or a tap; until then, and
 * where a browser cannot draw aside, the gradient smoke stays in its place.
 */
export function Silk() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas || typeof Worker !== 'function' || typeof canvas.transferControlToOffscreen !== 'function') return undefined;
    let worker: Worker | null = null;
    let cleanup = () => {};

    const start = () => {
      worker = new Worker(new URL('./silk.worker.ts', import.meta.url), { type: 'module' });
      const post = (message: ToSilk, transfer: Transferable[] = []) => worker?.postMessage(message, transfer);
      const offscreen = canvas.transferControlToOffscreen();
      // Phones draw fewer frames: the folds move slowly, 20 a second is enough.
      const fps = matchMedia('(pointer: coarse)').matches ? 20 : 30;
      post({ type: 'init', canvas: offscreen, ...size(), light: light(), still: reduced() || modest(), fps }, [offscreen]);

      worker.onmessage = (event: MessageEvent<FromSilk>) => {
        if (event.data.type === 'ready') {
          canvas.dataset.ready = '';
          document.documentElement.dataset.silk = '';
        } else {
          worker?.terminate();
        }
      };
      worker.onerror = () => worker?.terminate();

      let resizing = 0;
      const onResize = () => {
        window.clearTimeout(resizing);
        resizing = window.setTimeout(() => post({ type: 'size', ...size() }), 150);
      };
      const onVisible = () => post({ type: 'run', run: !document.hidden });
      const motion = matchMedia('(prefers-reduced-motion: reduce)');
      const onMotion = () => post({ type: 'still', still: reduced() || modest() });
      const observer = new MutationObserver(() => {
        post({ type: 'theme', light: light() });
        onMotion();
      });
      observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'data-motion'] });
      window.addEventListener('resize', onResize);
      document.addEventListener('visibilitychange', onVisible);
      motion.addEventListener('change', onMotion);
      cleanup = () => {
        observer.disconnect();
        window.removeEventListener('resize', onResize);
        document.removeEventListener('visibilitychange', onVisible);
        motion.removeEventListener('change', onMotion);
        worker?.terminate();
        delete document.documentElement.dataset.silk;
      };
    };

    // After the page has loaded and the browser is idle: the first paint and the first tap come first.
    let idle = 0;
    const schedule = () => {
      idle = typeof requestIdleCallback === 'function' ? requestIdleCallback(start, { timeout: 2500 }) : window.setTimeout(start, 1200);
    };
    if (document.readyState === 'complete') schedule();
    else window.addEventListener('load', schedule, { once: true });

    return () => {
      window.removeEventListener('load', schedule);
      if (typeof cancelIdleCallback === 'function') cancelIdleCallback(idle);
      window.clearTimeout(idle);
      cleanup();
    };
  }, []);

  return <canvas ref={ref} className={styles.silk} aria-hidden="true" data-print="hide" />;
}
