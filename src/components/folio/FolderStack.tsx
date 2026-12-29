'use client';

import { useEffect, useRef } from 'react';

const still = () => document.documentElement.dataset.motion === 'off' || matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * On a phone the projects pile up like folders (position: sticky, in the stylesheet). This
 * marks the ones that lie under another, so that only their tab shows, and takes the reader
 * back to a covered project when its tab is tapped or when the keyboard enters it.
 */
export function FolderStack() {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const list = ref.current?.parentElement;
    if (!list) return undefined;
    const phone = matchMedia('(max-width: 47.99rem)');
    const folders = [...list.querySelectorAll<HTMLElement>('[data-folder]')].filter((folder) => !folder.hasAttribute('data-beyond'));
    let frame = 0;

    const update = () => {
      frame = 0;
      const boxes = folders.map((folder) => folder.getBoundingClientRect());
      folders.forEach((folder, i) => {
        const next = boxes[i + 1];
        const under = phone.matches && Boolean(next) && getComputedStyle(folder).position === 'sticky' && next.top - boxes[i].top < boxes[i].height * 0.4;
        folder.toggleAttribute('data-under', under);
      });
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    /** The page goes back to where this folder lay on top. */
    const bringBack = (folder: HTMLElement) => {
      const mark = folder.previousElementSibling;
      mark?.scrollIntoView({ block: 'start', behavior: still() ? 'auto' : 'smooth' });
    };
    const covered = (event: Event) => (event.target instanceof Element ? event.target.closest<HTMLElement>('[data-folder][data-under]') : null);
    const onClick = (event: MouseEvent) => {
      const folder = covered(event);
      if (!folder) return;
      // A covered project is brought back first; its links work once it is on top.
      event.preventDefault();
      event.stopPropagation();
      bringBack(folder);
    };
    const onFocus = (event: FocusEvent) => {
      const folder = covered(event);
      if (folder && event.target instanceof Element && event.target.matches(':focus-visible')) bringBack(folder);
    };

    // Scroll work runs only while the pile is on screen.
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && phone.matches) window.addEventListener('scroll', onScroll, { passive: true });
      else window.removeEventListener('scroll', onScroll);
      update();
    });
    observer.observe(list);
    // A section above that takes its real height moves the pile without a scroll (Safari).
    const moved = new ResizeObserver(onScroll);
    moved.observe(document.body);
    phone.addEventListener('change', update);
    list.addEventListener('click', onClick, true);
    list.addEventListener('focusin', onFocus);
    return () => {
      observer.disconnect();
      moved.disconnect();
      window.removeEventListener('scroll', onScroll);
      phone.removeEventListener('change', update);
      list.removeEventListener('click', onClick, true);
      list.removeEventListener('focusin', onFocus);
      cancelAnimationFrame(frame);
    };
  }, []);

  return <span ref={ref} hidden />;
}
