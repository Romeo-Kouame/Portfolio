'use client';

import { useSyncExternalStore } from 'react';
import { Icon } from '@/components/ui/Icon';
import type { Copy } from '@/lib/copy';
import styles from './Preferences.module.css';

type Key = 'theme' | 'motion' | 'keys';

// The colour of the browser's own bar, for each theme (see viewport in the layout).
const BAR = { light: '#f2f2ef', dark: '#0f0f0f' };

/** The browser's own bar takes the colour of the theme in use (night by default). */
export function paintBrowserBar() {
  const dark = document.documentElement.dataset.theme !== 'light';
  for (const meta of document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]')) meta.content = dark ? BAR.dark : BAR.light;
}

// The choices live on <html> (set before first paint by the inline script in
// the layout) and in localStorage, so they survive the next visit.
function subscribe(onChange: () => void): () => void {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'data-motion', 'data-keys'] });
  return () => observer.disconnect();
}

function read(key: Key): string {
  const value = document.documentElement.dataset[key];
  return key === 'theme' ? value || 'dark' : value || 'on';
}

export function setPreference(key: Key, value: string) {
  document.documentElement.dataset[key] = value;
  if (key === 'theme') paintBrowserBar();
  try {
    localStorage.setItem(key, value);
  } catch {
    // Private browsing: the choice lasts for this page only.
  }
}

export function usePreference(key: Key, initial: string): string {
  return useSyncExternalStore(
    subscribe,
    () => read(key),
    () => initial,
  );
}

/** The animation switch alone, within reach at the top of every page. */
// The wording comes in as props: importing the dictionary here would send both languages to every page.
export function MotionSwitch({ copy, className }: { copy: Copy['prefs']; className?: string }) {
  const still = usePreference('motion', 'on') === 'off';
  return (
    <button
      type="button"
      className={className}
      aria-pressed={!still}
      aria-label={copy.motion}
      title={copy.motion}
      onClick={() => setPreference('motion', still ? 'on' : 'off')}
    >
      <Icon name={still ? 'play' : 'pause'} size={18} />
    </button>
  );
}

export function Preferences({ copy, className, withKeys = false }: { copy: Copy['prefs']; className?: string; withKeys?: boolean }) {
  const theme = usePreference('theme', 'dark');
  const motion = usePreference('motion', 'on');
  const keys = usePreference('keys', 'on');
  const dark = theme === 'dark';
  const still = motion === 'off';

  return (
    <div className={[styles.prefs, className].filter(Boolean).join(' ')} role="group" aria-label={copy.label}>
      <button type="button" className={styles.toggle} aria-pressed={dark} onClick={() => setPreference('theme', dark ? 'light' : 'dark')}>
        <span className={styles.label}>{copy.theme}</span>
        <span className={styles.value}>{dark ? copy.dark : copy.light}</span>
      </button>
      <button type="button" className={styles.toggle} aria-pressed={!still} onClick={() => setPreference('motion', still ? 'on' : 'off')}>
        <span className={styles.label}>{copy.motion}</span>
        <span className={styles.value}>{still ? copy.motionOff : copy.motionOn}</span>
      </button>
      {withKeys ? (
        <button type="button" className={styles.toggle} aria-pressed={keys !== 'off'} onClick={() => setPreference('keys', keys === 'off' ? 'on' : 'off')}>
          <span className={styles.label}>{copy.keys}</span>
          <span className={styles.value}>{keys === 'off' ? copy.keysOff : copy.keysOn}</span>
        </button>
      ) : null}
    </div>
  );
}
