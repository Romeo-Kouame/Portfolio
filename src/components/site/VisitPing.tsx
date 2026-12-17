'use client';

import { useEffect } from 'react';
import { type EventName, track } from '@/lib/track';

const KEY = 'portfolio-last-visit';

/** Once the page has settled: the count must never compete with what the visitor came for. */
function whenIdle(task: () => void): () => void {
  if ('requestIdleCallback' in window) {
    const id = window.requestIdleCallback(task, { timeout: 4000 });
    return () => window.cancelIdleCallback(id);
  }
  const id = setTimeout(task, 1500);
  return () => clearTimeout(id);
}

/**
 * Counts about one visit per browser per day for the admin's counter, and
 * records the named events of links marked with data-track (TrackedLink).
 */
export function VisitPing() {
  useEffect(
    () =>
      whenIdle(() => {
        const today = new Date().toISOString().slice(0, 10);
        try {
          if (localStorage.getItem(KEY) === today) return;
        } catch {
          return;
        }
        fetch('/api/visit', { method: 'POST', keepalive: true })
          .then((res) => {
            if (res.ok) localStorage.setItem(KEY, today);
          })
          .catch(() => {});
      }),
    [],
  );

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const link = event.target instanceof Element ? event.target.closest<HTMLElement>('[data-track]') : null;
      if (!link) return;
      let props: Record<string, string> | undefined;
      try {
        props = link.dataset.trackProps ? (JSON.parse(link.dataset.trackProps) as Record<string, string>) : undefined;
      } catch {
        props = undefined;
      }
      track(link.dataset.track as EventName, props);
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, []);
  return null;
}
