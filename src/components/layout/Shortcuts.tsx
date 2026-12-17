'use client';

import { useEffect, useRef } from 'react';
import { getCopy } from '@/lib/copy';
import type { Lang } from '@/lib/types';
import styles from './Shortcuts.module.css';

/** "?" opens the list of keyboard shortcuts. */
export function Shortcuts({ lang }: { lang: Lang }) {
  const copy = getCopy(lang).shortcuts;
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== '?' || event.metaKey || event.ctrlKey || event.altKey || document.documentElement.dataset.keys === 'off') return;
      const target = event.target as HTMLElement | null;
      if (target && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName))) return;
      event.preventDefault();
      const el = dialog.current;
      if (el && !el.open) el.showModal();
    };
    const onOpen = () => dialog.current?.showModal();
    window.addEventListener('keydown', onKey);
    window.addEventListener('shortcuts:open', onOpen);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('shortcuts:open', onOpen);
    };
  }, []);

  return (
    <dialog
      ref={dialog}
      className={styles.dialog}
      aria-labelledby="shortcuts-title"
      onClick={(event) => event.target === dialog.current && dialog.current?.close()}
      data-field="paper"
    >
      <h2 id="shortcuts-title" className={styles.title}>
        {copy.title}
      </h2>
      <dl className={styles.list}>
        {copy.keys.map(([key, label]) => (
          <div key={key} className={styles.row}>
            <dt>
              <kbd className={styles.key}>{key}</kbd>
            </dt>
            <dd>{label}</dd>
          </div>
        ))}
      </dl>
      <form method="dialog">
        <button type="submit" className={styles.close}>
          {copy.close}
        </button>
      </form>
    </dialog>
  );
}

/** A button anywhere on the page that opens the shortcuts. */
export function openShortcuts() {
  window.dispatchEvent(new Event('shortcuts:open'));
}
