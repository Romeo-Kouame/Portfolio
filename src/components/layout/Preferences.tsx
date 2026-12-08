'use client';

import { useSyncExternalStore } from 'react';
import { getCopy } from '@/lib/copy';
import type { Lang } from '@/lib/types';
import styles from './Preferences.module.css';

type Key = 'theme' | 'motion';

// The choices live on <html> (set before first paint by the inline script in
// the layout) and in localStorage, so they survive the next visit.
function subscribe(onChange: () => void): () => void {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'data-motion'] });
  return () => observer.disconnect();
}

function read(key: Key): string {
  const value = document.documentElement.dataset[key];
  return key === 'theme' ? value || 'light' : value || 'on';
}

function write(key: Key, value: string) {
  document.documentElement.dataset[key] = value;
  try {
    localStorage.setItem(key, value);
  } catch {
    // Private browsing: the choice lasts for this page only.
  }
}

export function Preferences({ lang, className }: { lang: Lang; className?: string }) {
  const copy = getCopy(lang).prefs;
  const theme = useSyncExternalStore(
    subscribe,
    () => read('theme'),
    () => 'light',
  );
  const motion = useSyncExternalStore(
    subscribe,
    () => read('motion'),
    () => 'on',
  );
  const dark = theme === 'dark';
  const still = motion === 'off';

  return (
    <div className={[styles.prefs, className].filter(Boolean).join(' ')} role="group" aria-label={copy.label}>
      <button type="button" className={styles.toggle} aria-pressed={dark} onClick={() => write('theme', dark ? 'light' : 'dark')}>
        <span className={styles.label}>{copy.theme}</span>
        <span className={styles.value}>{dark ? copy.dark : copy.light}</span>
      </button>
      <button type="button" className={styles.toggle} aria-pressed={!still} onClick={() => write('motion', still ? 'on' : 'off')}>
        <span className={styles.label}>{copy.motion}</span>
        <span className={styles.value}>{still ? copy.motionOff : copy.motionOn}</span>
      </button>
    </div>
  );
}
