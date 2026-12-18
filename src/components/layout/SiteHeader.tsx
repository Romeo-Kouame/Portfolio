'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { ButtonLink } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import type { HeaderCopy } from '@/lib/copy';
import { localePath, switchLangPath } from '@/lib/i18n';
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
  const pathname = usePathname() || '/';
  const [open, setOpen] = useState(false);
  const [openedAt, setOpenedAt] = useState(pathname);
  const menuButton = useRef<HTMLButtonElement>(null);
  const home = localePath(lang, '/');
  const onHome = pathname === home;

  // Closing the menu when the page changes: adjust state while rendering.
  if (openedAt !== pathname) {
    setOpenedAt(pathname);
    setOpen(false);
  }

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
    document.body.style.overflow = 'hidden';
    behind.forEach((el) => (el.inert = true));
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      behind.forEach((el) => (el.inert = false));
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const otherLang: Lang = lang === 'fr' ? 'en' : 'fr';
  const otherPath = switchLangPath(pathname, otherLang);

  return (
    <>
      <header className={styles.header} data-home={onHome ? '' : undefined} data-print="hide">
        <Link href={home} className={styles.brand} aria-current={onHome ? 'page' : undefined}>
          <Mark size={34} />
          <span className={styles.name}>{name}</span>
        </Link>
        <Clock label={copy.clock} lang={lang} className={styles.clock} />
        <button
          ref={menuButton}
          type="button"
          className={styles.menuButton}
          aria-expanded={open}
          aria-controls="site-menu"
          aria-label={open ? copy.menu.close : copy.menu.open}
          onClick={() => setOpen((value) => !value)}
        >
          <Icon name={open ? 'close' : 'list'} size={22} />
        </button>
      </header>

      {open ? (
        <div id="site-menu" className={styles.sheet} role="dialog" aria-modal="true" aria-label={copy.menu.title}>
          <nav aria-label={copy.folio.sectionsLabel}>
            <ul className={styles.sheetList}>
              {sections.map((section) => (
                <li key={section.id}>
                  <a className={styles.sheetLink} href={onHome ? `#${section.id}` : `${home}#${section.id}`} onClick={() => setOpen(false)}>
                    <Icon name={section.icon} size={22} />
                    {section.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <div className={styles.sheetFoot}>
            {resumeUrl ? (
              <ButtonLink href={resumeUrl} variant="primary" download={copy.cvFile} onClick={() => track('cv_download', { from: 'menu' })}>
                <Icon name="download" size={18} data-motion="down" />
                {copy.cv}
              </ButtonLink>
            ) : null}
            <ButtonLink href={otherPath} hrefLang={otherLang} lang={otherLang} variant="outline">
              <Icon name="translate" size={18} />
              {copy.lang.switchTo}
            </ButtonLink>
          </div>
          <Preferences copy={copy.prefs} />
        </div>
      ) : null}
    </>
  );
}
