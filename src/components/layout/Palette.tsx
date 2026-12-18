'use client';

import { usePathname, useRouter } from 'next/navigation';
import { type KeyboardEvent as ReactKeyboardEvent, useEffect, useRef, useState } from 'react';
import { Icon, type IconName } from '@/components/ui/Icon';
import { announce } from '@/lib/announce';
import type { Copy } from '@/lib/copy';
import { localePath, publicPath, switchLangPath } from '@/lib/i18n';
import type { Lang } from '@/lib/types';
import { openShortcuts } from './Shortcuts';
import { setTheme } from './Preferences';
import styles from './Palette.module.css';

interface Place {
  href: string;
  label: string;
  hint?: string;
}

interface Props {
  lang: Lang;
  copy: Copy['palette'];
  themeNames: { light: string; dark: string; now: string };
  sections: { id: string; label: string }[];
  pages: Place[];
  projects: Place[];
  resumeUrl?: string;
}

type Action = 'theme' | 'settings' | 'keys' | 'cv';

interface Entry {
  key: string;
  group: string;
  label: string;
  hint?: string;
  icon: IconName;
  /** Where it leads, or what it does. */
  href?: string;
  action?: Action;
}

/** Lower case and without accents, so « a propos » finds « À propos ». */
const fold = (text: string) =>
  text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();

/** Ctrl K (⌘ K on a Mac): one box to reach any section, page, project or setting by typing a few letters. */
export function Palette({ lang, copy, themeNames, sections, pages, projects, resumeUrl }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const dialog = useRef<HTMLDialogElement>(null);
  // Nothing is put in the page until the box is first asked for.
  const [wanted, setWanted] = useState(false);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);

  useEffect(() => {
    if (wanted && dialog.current && !dialog.current.open) dialog.current.showModal();
  }, [wanted]);

  useEffect(() => {
    const open = () => {
      setQuery('');
      setActive(0);
      const el = dialog.current;
      if (!el) setWanted(true);
      else if (!el.open) el.showModal();
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() !== 'k' || !(event.ctrlKey || event.metaKey) || event.altKey || event.shiftKey) return;
      event.preventDefault();
      open();
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('palette:open', open);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('palette:open', open);
    };
  }, []);

  // The chosen line stays in view while the arrows walk the list.
  useEffect(() => {
    document.getElementById(`palette-${active}`)?.scrollIntoView({ block: 'nearest' });
  }, [active]);

  if (!wanted) return null;

  const home = localePath(lang, '/');
  const onHome = publicPath(pathname) === home;
  const wide = matchMedia('(min-width: 64rem) and (min-height: 32rem)').matches;

  const entries: Entry[] = [
    ...sections.map((section) => ({
      key: `s-${section.id}`,
      group: copy.sections,
      label: section.label,
      icon: 'arrowRight' as const,
      href: onHome ? `#${section.id}` : `${home}#${section.id}`,
    })),
    ...pages.map((page) => ({ key: `p-${page.href}`, group: copy.pages, label: page.label, icon: 'arrowRight' as const, href: page.href })),
    ...projects.map((project) => ({
      key: `w-${project.href}`,
      group: copy.projects,
      label: project.label,
      hint: project.hint,
      icon: 'squaresFour' as const,
      href: project.href,
    })),
    { key: 'a-theme', group: copy.actions, label: copy.theme, icon: 'moon', action: 'theme' },
    { key: 'a-lang', group: copy.actions, label: copy.lang, icon: 'translate', href: switchLangPath(pathname, lang === 'fr' ? 'en' : 'fr') },
    ...(wide ? [{ key: 'a-settings', group: copy.actions, label: copy.settings, icon: 'gear' as const, action: 'settings' as const }] : []),
    { key: 'a-keys', group: copy.actions, label: copy.shortcuts, icon: 'keyboard', action: 'keys' },
    ...(resumeUrl ? [{ key: 'a-cv', group: copy.actions, label: copy.cv, icon: 'download' as const, action: 'cv' as const }] : []),
  ];

  const choose = (entry: Entry) => {
    dialog.current?.close();
    if (entry.href) {
      router.push(entry.href);
      return;
    }
    if (entry.action === 'theme') {
      const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
      setTheme(next);
      announce(themeNames.now.replace('{theme}', themeNames[next].toLowerCase()));
    } else if (entry.action === 'settings') {
      document.getElementById('settings')?.showPopover();
    } else if (entry.action === 'keys') {
      openShortcuts();
    } else if (entry.action === 'cv' && resumeUrl) {
      window.open(resumeUrl, '_blank', 'noopener');
    }
  };

  // Every word typed must appear in the line, its hint (sector, technologies) or its group.
  const words = fold(query).split(/\s+/).filter(Boolean);
  const shown = words.length
    ? entries.filter((entry) => words.every((word) => fold(`${entry.label} ${entry.hint || ''} ${entry.group}`).includes(word)))
    : entries;
  const at = Math.min(active, Math.max(0, shown.length - 1));
  const groups = [...new Set(shown.map((entry) => entry.group))];

  const onKeyDown = (event: ReactKeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      if (shown.length === 0) return;
      const step = event.key === 'ArrowDown' ? 1 : -1;
      setActive((at + step + shown.length) % shown.length);
    } else if (event.key === 'Enter') {
      event.preventDefault();
      if (shown[at]) choose(shown[at]);
    }
  };

  return (
    <dialog
      ref={dialog}
      className={styles.dialog}
      aria-label={copy.label}
      onClick={(event) => event.target === event.currentTarget && event.currentTarget.close()}
      data-field="paper"
    >
      <div className={styles.field}>
        <Icon name="search" size={18} />
        <input
          className={styles.input}
          type="text"
          role="combobox"
          aria-label={copy.label}
          aria-expanded="true"
          aria-controls="palette-list"
          aria-activedescendant={shown.length ? `palette-${at}` : undefined}
          aria-autocomplete="list"
          placeholder={copy.placeholder}
          value={query}
          autoComplete="off"
          spellCheck={false}
          enterKeyHint="go"
          autoFocus
          onChange={(event) => {
            setQuery(event.target.value);
            setActive(0);
          }}
          onKeyDown={onKeyDown}
        />
        <kbd className={styles.esc}>Esc</kbd>
      </div>

      <div id="palette-list" role="listbox" aria-label={copy.label} className={styles.list}>
        {shown.length === 0 ? <p className={styles.empty}>{copy.empty}</p> : null}
        {groups.map((group) => (
          <div key={group} role="group" aria-label={group} className={styles.group}>
            <p className={styles.groupName} aria-hidden="true">
              {group}
            </p>
            {shown.map((entry, index) =>
              entry.group === group ? (
                <div
                  key={entry.key}
                  id={`palette-${index}`}
                  role="option"
                  aria-selected={index === at}
                  className={styles.option}
                  onMouseMove={() => index !== at && setActive(index)}
                  onClick={() => choose(entry)}
                >
                  <Icon name={entry.icon} size={16} />
                  <span className={styles.label}>{entry.label}</span>
                  {entry.hint ? <span className={styles.hint}>{entry.hint}</span> : null}
                </div>
              ) : null,
            )}
          </div>
        ))}
      </div>

      <p className={styles.foot} aria-hidden="true">
        {copy.hint}
      </p>
    </dialog>
  );
}

/** A button anywhere on the page that opens the box. */
export function openPalette() {
  window.dispatchEvent(new Event('palette:open'));
}

/** The way in for those without a keyboard shortcut in mind: the footer's « Go to… ». */
export function PaletteButton({ label, className }: { label: string; className?: string }) {
  return (
    <button type="button" className={className} onClick={openPalette} aria-keyshortcuts="Control+K Meta+K">
      <Icon name="search" size={16} />
      {label}
      <kbd>Ctrl K</kbd>
    </button>
  );
}
