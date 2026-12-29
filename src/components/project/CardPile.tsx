'use client';

import { Children, type CSSProperties, type ReactNode, useEffect, useRef } from 'react';
import styles from './CardPile.module.css';

const still = () => document.documentElement.dataset.motion === 'off' || matchMedia('(prefers-reduced-motion: reduce)').matches;

/** The next card lies over most of this one. */
function isCovered(card: HTMLElement): boolean {
  const next = card.nextElementSibling;
  if (!next || getComputedStyle(card).position !== 'sticky') return false;
  const box = card.getBoundingClientRect();
  return next.getBoundingClientRect().top - box.top < box.height / 2;
}

/** Takes the page back to where this card lay on top. The cards are all the same height (stylesheet). */
function bringBack(card: HTMLElement) {
  const list = card.parentElement as HTMLElement;
  const step = card.offsetHeight + parseFloat(getComputedStyle(list).rowGap);
  const place = [...list.children].indexOf(card) * step;
  const top = window.scrollY + list.getBoundingClientRect().top + place - parseFloat(getComputedStyle(card).top);
  window.scrollTo({ top, behavior: still() ? 'instant' : 'smooth' });
}

/**
 * Cards that settle on one another as the page scrolls, each leaving its coloured edge in
 * sight (position: sticky, in the stylesheet). A covered card comes back when its edge is
 * clicked or when the keyboard enters it.
 */
export function CardPile({ children, label, home = false }: { children: ReactNode; label?: string; home?: boolean }) {
  const ref = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const list = ref.current;
    if (!list) return undefined;
    const cardOf = (event: Event) => (event.target instanceof Element ? event.target.closest<HTMLElement>('[data-pile] > li') : null);
    const onClick = (event: MouseEvent) => {
      const card = cardOf(event);
      if (!card || !isCovered(card)) return;
      // A covered project is brought back first; its link works once it is on top.
      event.preventDefault();
      event.stopPropagation();
      bringBack(card);
    };
    const onFocus = (event: FocusEvent) => {
      const card = cardOf(event);
      if (card && event.target instanceof Element && event.target.matches(':focus-visible') && isCovered(card)) bringBack(card);
    };
    list.addEventListener('click', onClick, true);
    list.addEventListener('focusin', onFocus);
    return () => {
      list.removeEventListener('click', onClick, true);
      list.removeEventListener('focusin', onFocus);
    };
  }, []);

  return (
    <ul ref={ref} className={styles.pile} data-pile={home ? 'home' : 'page'} aria-label={label}>
      {Children.map(children, (child, i) => (
        <li style={{ '--i': i } as CSSProperties}>{child}</li>
      ))}
    </ul>
  );
}
