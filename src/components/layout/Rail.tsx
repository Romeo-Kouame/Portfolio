'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Icon, type IconName } from '@/components/ui/Icon';
import type { HeaderCopy } from '@/lib/copy';
import { localePath, switchLangPath } from '@/lib/i18n';
import type { Lang } from '@/lib/types';
import { Clock } from './Clock';
import { paintBrowserBar, Preferences, setPreference, usePreference } from './Preferences';
import { ShortcutsButton } from './ShortcutsButton';
import styles from './Rail.module.css';

export interface RailSection {
  id: string;
  label: string;
  icon: IconName;
  /** The number key that leads there, if any. */
  shortcut?: string;
}

interface Props {
  lang: Lang;
  copy: HeaderCopy;
  sections: RailSection[];
}

/**
 * The round controls on the right edge (wide screens): settings, theme,
 * language, one button per section of the home page, back to top. The section
 * being read is marked. Number keys lead to the sections that declare one.
 */
export function Rail({ lang, copy, sections }: Props) {
  const pathname = usePathname() || '/';
  const router = useRouter();
  const home = localePath(lang, '/');
  const onHome = pathname === home;
  const [current, setCurrent] = useState('');
  const dark = usePreference('theme', 'dark') !== 'light';

  // Which section is being read: the one crossing the middle of the screen.
  useEffect(() => {
    if (!onHome) return undefined;
    const targets = sections.map((section) => document.getElementById(section.id)).filter((el): el is HTMLElement => Boolean(el));
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) if (entry.isIntersecting) setCurrent(entry.target.id);
      },
      { rootMargin: '-45% 0px -50% 0px' },
    );
    targets.forEach((target) => observer.observe(target));
    return () => observer.disconnect();
  }, [onHome, sections]);

  // Number keys: each one leads where the rail link that declares it leads.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
      if (document.documentElement.dataset.keys === 'off' || !/^[0-9]$/.test(event.key)) return;
      const target = event.target as HTMLElement | null;
      if (target && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName))) return;
      const link = document.querySelector<HTMLAnchorElement>(`[data-keynav] a[aria-keyshortcuts="${event.key}"]`);
      if (link) router.push(link.pathname + link.search + link.hash);
    };
    window.addEventListener('keydown', onKey);
    // From now on the rail answers the keys, not the early script in the layout.
    document.documentElement.dataset.keysReady = '';
    return () => window.removeEventListener('keydown', onKey);
  }, [router]);

  useEffect(paintBrowserBar, [pathname, dark]);

  const otherLang: Lang = lang === 'fr' ? 'en' : 'fr';
  const otherPath = switchLangPath(pathname, otherLang);
  const hrefOf = (id: string) => (onHome ? `#${id}` : `${home}#${id}`);

  return (
    <div className={styles.rail} data-print="hide">
      <Clock label={copy.clock} lang={lang} className={styles.clock} />

      <div className={styles.column}>
        <button type="button" className={styles.round} popoverTarget="settings" aria-label={copy.folio.settings}>
          <Icon name="gear" size={18} />
          <span className={styles.tip} aria-hidden="true">
            {copy.folio.settings}
          </span>
        </button>
        <div id="settings" popover="auto" className={styles.popover} aria-label={copy.folio.settings}>
          <Preferences copy={copy.prefs} withKeys />
          <ShortcutsButton label={copy.shortcutsOpen} />
        </div>

        <button
          type="button"
          className={styles.round}
          onClick={() => setPreference('theme', dark ? 'light' : 'dark')}
          aria-label={dark ? copy.folio.toLight : copy.folio.toDark}
        >
          <Icon name={dark ? 'sun' : 'moon'} size={18} />
          <span className={styles.tip} aria-hidden="true">
            {dark ? copy.folio.toLight : copy.folio.toDark}
          </span>
        </button>

        <Link
          className={`${styles.round} ${styles.lang}`}
          href={otherPath}
          hrefLang={otherLang}
          lang={otherLang}
          // The same place on the other page: the section (#parcours...) is kept.
          onClick={(event) => {
            if (!window.location.hash || event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return;
            event.preventDefault();
            router.push(otherPath + window.location.hash);
          }}
        >
          {/* The visible code first, so the spoken name begins with what is seen. */}
          {copy.lang.short}
          <span className="visually-hidden"> – {copy.lang.switchTo}</span>
          <span className={styles.tip} aria-hidden="true">
            {copy.lang.switchTo}
          </span>
        </Link>

        <nav className={styles.nav} aria-label={copy.folio.sectionsLabel} data-keynav="">
          <ul>
            {sections.map((section) => (
              <li key={section.id}>
                <a
                  className={styles.navLink}
                  href={hrefOf(section.id)}
                  aria-current={onHome && current === section.id ? 'true' : undefined}
                  aria-keyshortcuts={section.shortcut}
                  aria-label={section.label}
                >
                  <Icon name={section.icon} size={18} />
                  <span className={styles.tip} aria-hidden="true">
                    {section.label}
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <a className={styles.round} href="#top" aria-label={copy.folio.up}>
          <Icon name="arrowUp" size={18} />
          <span className={styles.tip} aria-hidden="true">
            {copy.folio.up}
          </span>
        </a>
      </div>
    </div>
  );
}
