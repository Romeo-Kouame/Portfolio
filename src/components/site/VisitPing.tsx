'use client';

import { useEffect } from 'react';

const KEY = 'portfolio-last-visit';

/** Counts about one visit per browser per day for the admin's counter. */
export function VisitPing() {
  useEffect(() => {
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
  }, []);
  return null;
}
