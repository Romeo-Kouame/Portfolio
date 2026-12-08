'use client';

import { useSyncExternalStore } from 'react';

// Motion is allowed unless the system asks for less, or the visitor turned
// animations off with the site's own switch (html[data-motion="off"]).
function subscribe(onChange: () => void): () => void {
  const query = window.matchMedia('(prefers-reduced-motion: reduce)');
  query.addEventListener('change', onChange);
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-motion'] });
  return () => {
    query.removeEventListener('change', onChange);
    observer.disconnect();
  };
}

function snapshot(): boolean {
  return !window.matchMedia('(prefers-reduced-motion: reduce)').matches && document.documentElement.dataset.motion !== 'off';
}

export function useMotionAllowed(): boolean {
  return useSyncExternalStore(subscribe, snapshot, () => false);
}
