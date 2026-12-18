'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { type CSSProperties, useEffect, useRef, useState } from 'react';
import { ButtonLink } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import type { HeaderCopy } from '@/lib/copy';
import { localePath, publicPath, switchLangPath } from '@/lib/i18n';
import { track } from '@/lib/track';
import type { Lang } from '@/lib/types';
import { Clock } from './Clock';
import { Mark } from './Mark';
import { Preferences } from './Preferences';
import type { RailSection } from './Rail';
import styles from './SiteHeader.module.css';

interface Props {
  lang: Lang;
  copy: HeaderCopy;
  name: string;
  resumeUrl?: string;
  sections: RailSection[];
}

/**
 * Phones: a bar along the top (mark, Abidjan time, menu) on every page. Wide
 * screens: only the mark and name on the inner pages; on the home page the
 * portrait card and the rail do that work.
 */
export function SiteHeader({ lang, copy, name, resumeUrl, sections }: Props) {
  const pathname = publicPath(usePathname() || '/');
  const [open, setOpen] = useState(false);
  const [openedAt, setOpenedAt] = useState(pathname);
  const [current, setCurrent] = useState('');
  const menuButton = useRef<HTMLButtonElement>(null);
  const bar = useRef<HTMLElement>(null);
  const home = localePath(lang, '/');
  const onHome = pathname === home;

  // Closing the menu when the page changes: adjust state while rendering.
  if (openedAt !== pathname) {
    setOpenedAt(pathname);
    setOpen(false);
  }

  // Phones: the bar steps away while reading down, and comes back as soon as one scrolls up.
  useEffect(() => {
    const header = bar.current;
    if (!header) return undefined;
    let last = window.scrollY;
    let frame = 0;
    const update = () => {
      frame = 0;
      const y = window.scrollY;
      if (Math.abs(y - last) < 6) return;
      header.toggleAttribute('data-away', y > last && y > 120);
      last = y;
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  // While the menu is open, the page behind can be neither scrolled nor reached.
  useEffect(() => {
    if (!open) return undefined;
    const button = menuButton.current;
    const behind = document.querySelectorAll<HTMLElement>('body > main, body > footer');
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      setOpen(false);
      button?.focus();
    };
    // Held at the root, not on the body: a body that clips becomes the scroller,
    // and the sticky bar would then stick to it, far up the page.
    document.documentElement.style.overflow = 'hidden';
    behind.forEach((el) => (el.inert = true));
    window.addEventListener('keydown', onKey);
    return () => {
      document.documentElement.style.overflow = '';
      behind.forEach((el) => (el.inert = false));
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const otherLang: Lang = lang === 'fr' ? 'en' : 'fr';
  const otherPath = switchLangPath(pathname, otherLang);

  const toggle = () => {
    // The section being read is marked in the menu: the last one whose top has passed the upper third.
    if (!open && onHome) {
      const passed = sections.filter((section) => (document.getElementById(section.id)?.getBoundingClientRect().top ?? Infinity) < innerHeight / 3);
      setCurrent(passed.at(-1)?.id ?? '');
    }
    setOpen((value) => !value);
  };

  return (
    <>
      <header ref={bar} className={styles.header} data-home={onHome ? '' : undefined} data-open={open ? '' : undefined} data-print="hide">
        <Link href={home} className={styles.brand} aria-current={onHome ? 'page' : undefined}>
          <Mark size={34} />
          <span className={styles.name}>{name}</span>
        </Link>
        <Clock label={copy.clock} lang={lang} className={styles.clock} withDate={false} />
        <button
          ref={menuButton}
          type="button"
          className={styles.menuButton}
          aria-expanded={open}
          aria-controls="site-menu"
          aria-label={open ? copy.menu.close : copy.menu.open}
          onClick={toggle}
        >
          <Icon name={open ? 'close' : 'list'} size={22} />
        </button>
      </header>

      {open ? (
        <div id="site-menu" className={styles.sheet} role="dialog" aria-modal="true" aria-label={copy.menu.title}>
          <nav aria-label={copy.folio.sectionsLabel}>
            <ul className={styles.sheetList}>
              {sections.map((section, i) => (
                <li key={section.id} style={{ '--i': i } as CSSProperties}>
                  <a
                    className={styles.sheetLink}
                    href={onHome ? `#${section.id}` : `${home}#${section.id}`}
                    aria-current={section.id === current ? 'location' : undefined}
                    onClick={() => setOpen(false)}
                  >
                    <Icon name={section.icon} size={22} />
                    {section.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <div className={styles.sheetSettings}>
            <Preferences copy={copy.prefs} className={styles.sheetPrefs} />
            <a className={styles.sheetLang} href={otherPath} hrefLang={otherLang} lang={otherLang}>
              <span className={styles.sheetLangCode}>{copy.lang.short}</span>
              {copy.lang.switchTo}
            </a>
          </div>
          {resumeUrl ? (
            <div className={styles.sheetCta}>
              <ButtonLink href={resumeUrl} variant="primary" download={copy.cvFile} onClick={() => track('cv_download', { from: 'menu' })}>
                <Icon name="download" size={18} data-motion="down" />
                {copy.cv}
              </ButtonLink>
            </div>
          ) : null}
        </div>
      ) : null}
    </>
  );
}
