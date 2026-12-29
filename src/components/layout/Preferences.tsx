'use client';

import { useSyncExternalStore } from 'react';
import { Icon } from '@/components/ui/Icon';
import type { Copy } from '@/lib/copy';
import styles from './Preferences.module.css';

type Key = 'theme' | 'motion' | 'keys' | 'text' | 'backdrop' | 'contrast' | 'readable';

/** Every choice kept between visits, so they can all be undone at once. */
const STORED = ['theme', 'motion', 'keys', 'text', 'backdrop', 'contrast', 'readable'] as const;
export type ThemeChoice = 'auto' | 'light' | 'dark';

// The colour of the browser's own bar, for each theme (see viewport in the layout).
const BAR = { light: '#f2f2ef', dark: '#0f0f0f' };
/** Text sizes, as a share of the browser's own: every size on the site is in rem, so all follow. */
export const TEXT_STEPS = ['0', '1', '2'] as const;

/** The browser's own bar takes the colour of the theme in use. */
export function paintBrowserBar() {
  const dark = document.documentElement.dataset.theme !== 'light';
  for (const meta of document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]')) meta.content = dark ? BAR.dark : BAR.light;
}

// The choices live on <html> (set before first paint by the inline script in
// the layout) and in localStorage, so they survive the next visit.
function subscribe(onChange: () => void): () => void {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-theme', 'data-theme-auto', 'data-motion', 'data-keys', 'data-text', 'data-backdrop', 'data-contrast', 'data-readable'],
  });
  return () => observer.disconnect();
}

function read(key: Key): string {
  const value = document.documentElement.dataset[key];
  if (key === 'theme') return value || 'dark';
  if (key === 'text') return value || '0';
  if (key === 'contrast' || key === 'readable') return value || 'off';
  return value || 'on';
}

function store(key: string, value: string | null) {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, value);
  } catch {
    // Private browsing: the choice lasts for this page only.
  }
}

export function setPreference(key: Exclude<Key, 'theme'>, value: string) {
  document.documentElement.dataset[key] = value;
  store(key, value);
}

/** Back to how a first visit sees the site: the night theme, everything else on its default. */
export function resetPreferences() {
  const root = document.documentElement;
  for (const key of STORED) {
    if (key !== 'theme') delete root.dataset[key];
    store(key, null);
  }
  setTheme('dark');
  store('theme', null);
}

/** Dark (the default on a first visit), light, or the device's own setting. */
export function setTheme(choice: ThemeChoice) {
  const root = document.documentElement;
  if (choice === 'auto') {
    root.dataset.themeAuto = '';
    root.dataset.theme = matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
    store('theme', 'auto');
  } else {
    delete root.dataset.themeAuto;
    root.dataset.theme = choice;
    store('theme', choice);
  }
  paintBrowserBar();
}

export function usePreference(key: Key, initial: string): string {
  return useSyncExternalStore(
    subscribe,
    () => read(key),
    () => initial,
  );
}

/** Which theme was chosen: light, dark, or the device's. */
export function useThemeChoice(): ThemeChoice {
  return useSyncExternalStore(
    subscribe,
    () => (document.documentElement.dataset.themeAuto !== undefined ? 'auto' : read('theme') === 'light' ? 'light' : 'dark'),
    () => 'dark' as const,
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

/** A setting that is on or off, drawn as a switch: what it sets, a hint, then the switch itself. */
function Switch({ label, hint, on, onChange, shortcut }: { label: string; hint?: string; on: boolean; onChange: () => void; shortcut?: string }) {
  return (
    <button type="button" role="switch" aria-checked={on} className={styles.toggle} onClick={onChange} aria-keyshortcuts={shortcut}>
      <span className={styles.label}>
        {label}
        {hint ? <span className={styles.hint}>{hint}</span> : null}
      </span>
      <span className={styles.switch} aria-hidden="true" />
    </button>
  );
}

interface Props {
  copy: Copy['prefs'];
  className?: string;
  /** Light, dark or automatic in three buttons (the phone menu), or the automatic switch alone (the rail, which has its own light and dark button). */
  theme?: 'choice' | 'auto';
  withKeys?: boolean;
  withText?: boolean;
}

export function Preferences({ copy, className, theme = 'choice', withKeys = false, withText = true }: Props) {
  const choice = useThemeChoice();
  const motion = usePreference('motion', 'on');
  const keys = usePreference('keys', 'on');
  const backdrop = usePreference('backdrop', 'on');
  const contrast = usePreference('contrast', 'off');
  const readable = usePreference('readable', 'off');
  const text = Number(usePreference('text', '0'));
  const still = motion === 'off';

  return (
    <div className={[styles.prefs, className].filter(Boolean).join(' ')} role="group" aria-label={copy.label}>
      {theme === 'choice' ? (
        <div className={styles.row}>
          <span className={styles.label} id="pref-theme">
            {copy.theme}
          </span>
          <div className={styles.segments} role="radiogroup" aria-labelledby="pref-theme">
            {(['dark', 'light', 'auto'] as const).map((value) => (
              <button key={value} type="button" role="radio" aria-checked={choice === value} className={styles.segment} onClick={() => setTheme(value)}>
                {value === 'auto' ? copy.auto : value === 'light' ? copy.light : copy.dark}
              </button>
            ))}
          </div>
        </div>
      ) : (
        <Switch
          label={copy.themeAuto}
          hint={copy.themeAutoHint}
          on={choice === 'auto'}
          onChange={() => setTheme(choice === 'auto' ? (document.documentElement.dataset.theme === 'light' ? 'light' : 'dark') : 'auto')}
        />
      )}
      <Switch label={copy.motion} on={!still} onChange={() => setPreference('motion', still ? 'on' : 'off')} />
      <Switch label={copy.backdrop} on={backdrop !== 'off' && !still} onChange={() => setPreference('backdrop', backdrop === 'off' ? 'on' : 'off')} />
      <Switch label={copy.contrast} on={contrast === 'more'} onChange={() => setPreference('contrast', contrast === 'more' ? 'off' : 'more')} />
      <Switch
        label={copy.readable}
        hint={copy.readableHint}
        on={readable === 'on'}
        onChange={() => setPreference('readable', readable === 'on' ? 'off' : 'on')}
      />
      {withKeys ? <Switch label={copy.keys} on={keys !== 'off'} onChange={() => setPreference('keys', keys === 'off' ? 'on' : 'off')} /> : null}
      {withText ? (
        <div className={styles.row}>
          <span className={styles.label}>{copy.text}</span>
          <div className={styles.steps}>
            <button
              type="button"
              className={styles.step}
              aria-label={copy.smaller}
              disabled={text <= 0}
              onClick={() => setPreference('text', String(text - 1))}
            >
              <Icon name="minus" size={14} />
            </button>
            <span className={styles.stepValue} aria-live="polite">
              {[100, 112, 125][text] ?? 100} %
            </span>
            <button
              type="button"
              className={styles.step}
              aria-label={copy.larger}
              disabled={text >= TEXT_STEPS.length - 1}
              onClick={() => setPreference('text', String(text + 1))}
            >
              <Icon name="plus" size={14} />
            </button>
          </div>
        </div>
      ) : null}
      <button type="button" className={styles.more} onClick={resetPreferences}>
        {copy.reset}
        <Icon name="undo" size={14} />
      </button>
    </div>
  );
}
