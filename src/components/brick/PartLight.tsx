'use client';

import { useEffect } from 'react';

/**
 * The legend drives the page: pointing at a part ([data-part]) lights every
 * set that uses it ([data-parts~=key]) and lets the others step back.
 */
export function PartLight() {
  useEffect(() => {
    const root = document.documentElement;
    let lit: Element[] = [];
    const clear = () => {
      for (const el of lit) el.removeAttribute('data-lit');
      lit = [];
      delete root.dataset.lighting;
    };
    const partAt = (target: EventTarget | null) => (target instanceof Element ? target.closest<HTMLElement>('[data-part]') : null);
    const light = (event: Event) => {
      const part = partAt(event.target);
      const key = part?.dataset.part;
      if (!key) return;
      clear();
      lit = [...document.querySelectorAll(`[data-parts~="${CSS.escape(key)}"]`)];
      for (const el of lit) el.setAttribute('data-lit', '');
      root.dataset.lighting = key;
    };
    const leave = (event: Event) => {
      const part = partAt(event.target);
      const next = (event as PointerEvent | FocusEvent).relatedTarget;
      if (part && !(next instanceof Node && part.contains(next))) clear();
    };
    document.addEventListener('pointerover', light);
    document.addEventListener('pointerout', leave);
    document.addEventListener('focusin', light);
    document.addEventListener('focusout', leave);
    return () => {
      clear();
      document.removeEventListener('pointerover', light);
      document.removeEventListener('pointerout', leave);
      document.removeEventListener('focusin', light);
      document.removeEventListener('focusout', leave);
    };
  }, []);
  return null;
}
