'use client';

import { useEffect, useRef, useState } from 'react';
import type { Copy } from '@/lib/copy';
import styles from './Shortcuts.module.css';

/** "?" opens the list of keyboard shortcuts. */
export function Shortcuts({ copy }: { copy: Copy['shortcuts'] }) {
  const dialog = useRef<HTMLDialogElement>(null);
  // The list is only put in the page the first time it is asked for.
  const [wanted, setWanted] = useState(false);

  useEffect(() => {
    if (wanted && dialog.current && !dialog.current.open) dialog.current.showModal();
  }, [wanted]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== '?' || event.metaKey || event.ctrlKey || event.altKey || document.documentElement.dataset.keys === 'off') return;
      const target = event.target as HTMLElement | null;
      if (target && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName))) return;
      event.preventDefault();
      const el = dialog.current;
      if (!el) setWanted(true);
      else if (!el.open) el.showModal();
    };
    const onOpen = () => {
      const el = dialog.current;
      if (!el) setWanted(true);
      else if (!el.open) el.showModal();
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('shortcuts:open', onOpen);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('shortcuts:open', onOpen);
    };
  }, []);

  if (!wanted) return null;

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
