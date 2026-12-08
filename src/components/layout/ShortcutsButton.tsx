'use client';

import { openShortcuts } from './Shortcuts';
import styles from './Preferences.module.css';

export function ShortcutsButton({ label }: { label: string }) {
  return (
    <button type="button" className={styles.toggle} onClick={openShortcuts} aria-keyshortcuts="?">
      <kbd className={styles.value}>?</kbd>
      <span className={styles.label}>{label}</span>
    </button>
  );
}
