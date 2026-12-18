'use client';

import { useEffect, useRef } from 'react';
import { SILK_SCALE, type FromSilk, type ToSilk } from './silkShader';
import styles from './Silk.module.css';

const reduced = () => document.documentElement.dataset.motion === 'off' || matchMedia('(prefers-reduced-motion: reduce)').matches;
// Switched off in the settings: nothing is drawn at all.
const off = () => document.documentElement.dataset.backdrop === 'off';
const light = () => document.documentElement.dataset.theme === 'light';
// A modest device draws half as many frames: the folds move slowly, it still reads as motion.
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
    // A visitor saving data keeps the light gradient smoke: no extra thread, no frames.
    if ((navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData) return undefined;
    let worker: Worker | null = null;
    let cleanup = () => {};

    const start = () => {
      worker = new Worker(new URL('./silk.worker.ts', import.meta.url), { type: 'module' });
      const post = (message: ToSilk, transfer: Transferable[] = []) => worker?.postMessage(message, transfer);
      const offscreen = canvas.transferControlToOffscreen();
      // 30 frames a second everywhere, 15 on a modest device: the folds move slowly, both read as smooth.
      const fps = modest() ? 15 : 30;
      post({ type: 'init', canvas: offscreen, ...size(), light: light(), still: reduced(), fps }, [offscreen]);
      if (off()) post({ type: 'run', run: false });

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
      const onVisible = () => post({ type: 'run', run: !document.hidden && !off() });
      const motion = matchMedia('(prefers-reduced-motion: reduce)');
      const onMotion = () => post({ type: 'still', still: reduced() });
      const observer = new MutationObserver(() => {
        post({ type: 'theme', light: light() });
        onMotion();
        onVisible();
      });
      observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'data-motion', 'data-backdrop'] });
      // The mouse breathes on the cloth; a quick scroll hurries the folds for a moment.
      let frame = 0;
      let pointer: { x: number; y: number } | null = null;
      let lastY = scrollY;
      let lastAt = performance.now();
      const send = () => {
        frame = 0;
        if (pointer) post({ type: 'pointer', ...pointer });
        pointer = null;
      };
      const onPointer = (event: PointerEvent) => {
        if (event.pointerType !== 'mouse' || reduced()) return;
        pointer = { x: event.clientX / innerWidth, y: 1 - event.clientY / innerHeight };
        if (!frame) frame = requestAnimationFrame(send);
      };
      const onLeave = () => post({ type: 'pointer', x: -1, y: -1 });
      const onScroll = () => {
        const now = performance.now();
        const speed = Math.abs(scrollY - lastY) / Math.max(16, now - lastAt);
        lastY = scrollY;
        lastAt = now;
        if (speed > 0.4) post({ type: 'pace', boost: speed * 1.2 });
      };
      window.addEventListener('pointermove', onPointer, { passive: true });
      document.documentElement.addEventListener('pointerleave', onLeave);
      window.addEventListener('scroll', onScroll, { passive: true });
      window.addEventListener('resize', onResize);
      document.addEventListener('visibilitychange', onVisible);
      motion.addEventListener('change', onMotion);
      cleanup = () => {
        observer.disconnect();
        cancelAnimationFrame(frame);
        window.removeEventListener('pointermove', onPointer);
        document.documentElement.removeEventListener('pointerleave', onLeave);
        window.removeEventListener('scroll', onScroll);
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

  return (
    <>
      <canvas ref={ref} className={styles.silk} aria-hidden="true" data-print="hide" data-backdrop-layer="" />
      <div className={styles.grain} aria-hidden="true" data-print="hide" data-backdrop-layer="" />
    </>
  );
}
