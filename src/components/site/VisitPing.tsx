'use client';

import { usePathname } from 'next/navigation';
import { useEffect } from 'react';
import { sourceOf } from '@/lib/sources';
import { type EventName, track } from '@/lib/track';

const KEY = 'portfolio-last-visit';
const OPENED = 'portfolio-opened';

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
  const pathname = usePathname();

  // Which projects are opened, once each per visit: the owner learns which ones draw people in.
  useEffect(() => {
    const slug = /\/projets\/([a-z0-9-]+)$/.exec(pathname)?.[1];
    if (!slug) return undefined;
    return whenIdle(() => {
      try {
        const opened = (sessionStorage.getItem(OPENED) || '').split(' ');
        if (opened.includes(slug)) return;
        sessionStorage.setItem(OPENED, [...opened, slug].join(' ').trim());
      } catch {
        return;
      }
      fetch(`/api/visit?kind=projet&slug=${slug}`, { method: 'POST', keepalive: true }).catch(() => {});
    });
  }, [pathname]);

  useEffect(
    () =>
      whenIdle(() => {
        const today = new Date().toISOString().slice(0, 10);
        try {
          if (localStorage.getItem(KEY) === today) return;
        } catch {
          return;
        }
        const from = sourceOf(window.location.search, document.referrer, window.location.hostname);
        fetch(`/api/visit?from=${from}`, { method: 'POST', keepalive: true })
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

  // How far the page of arrival is read: half way, then to its end. Each mark is sent once.
  useEffect(() => {
    const marks = [50, 90];
    let frame = 0;
    const measure = () => {
      frame = 0;
      const root = document.documentElement;
      const depth = ((window.scrollY + window.innerHeight) / root.scrollHeight) * 100;
      while (marks.length && depth >= marks[0]) track('scroll_depth', { depth: marks.shift() as number, path: window.location.pathname });
      if (!marks.length) window.removeEventListener('scroll', onScroll);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);
  return null;
}
