'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { Icon } from '@/components/ui/Icon';
import { ButtonLink } from '@/components/ui/Button';
import { getCopy } from '@/lib/copy';
import { localePath, switchLangPath } from '@/lib/i18n';
import { track } from '@/lib/track';
import type { Lang } from '@/lib/types';
import { Clock } from './Clock';
import { Mark } from './Mark';
import { MotionSwitch, paintBrowserBar, Preferences } from './Preferences';
import { useHour } from './useHour';
import styles from './SiteHeader.module.css';

interface Props {
  lang: Lang;
  name: string;
  resumeUrl?: string;
}

export function SiteHeader({ lang, name, resumeUrl }: Props) {
  const copy = getCopy(lang);
  const pathname = usePathname() || '/';
  const router = useRouter();
  const { hour, overSky } = useHour(pathname);
  const [open, setOpen] = useState(false);
  const [openedAt, setOpenedAt] = useState(pathname);
  const menuButton = useRef<HTMLButtonElement>(null);

  // Closing the menu when the page changes: adjust state while rendering.
  if (openedAt !== pathname) {
    setOpenedAt(pathname);
    setOpen(false);
  }

  const items = [
    { key: '1', href: localePath(lang, '/projets'), label: copy.nav.projects },
    { key: '2', href: localePath(lang, '/parcours'), label: copy.nav.career },
    { key: '3', href: localePath(lang, '/a-propos'), label: copy.nav.about },
    { key: '4', href: localePath(lang, '/contact'), label: copy.nav.contact },
  ];
  const home = localePath(lang, '/');
  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  // Number keys open the pages.
  useEffect(() => {
    const targets: Record<string, string> = { '0': home };
    for (const item of items) targets[item.key] = item.href;
    const onKey = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
      if (document.documentElement.dataset.keys === 'off') return;
      const target = event.target as HTMLElement | null;
      if (target && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName))) return;
      const href = targets[event.key];
      if (href) router.push(href);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang, router]);

  useEffect(paintBrowserBar, [pathname]);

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
  const langLink = (
    <Link className={styles.lang} href={switchLangPath(pathname, otherLang)} hrefLang={otherLang} lang={otherLang}>
      {copy.lang.short}
      <span className="visually-hidden"> — {copy.lang.switchTo}</span>
    </Link>
  );

  return (
    <>
      <header className={styles.header} data-hour={open ? 'night' : hour} data-clear={overSky && !open} data-print="hide">
        <div className={`container ${styles.inner}`}>
          <Link href={home} className={styles.brand} aria-current={pathname === home ? 'page' : undefined}>
            <Mark />
            <span className={styles.name}>{name}</span>
          </Link>

          <nav className={styles.nav} aria-label={copy.nav.label}>
            {items.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={styles.navLink}
                aria-current={isActive(item.href) ? 'page' : undefined}
                aria-keyshortcuts={item.key}
              >
                <span data-label={item.label}>{item.label}</span>
              </Link>
            ))}
          </nav>

          <div className={styles.tools}>
            <Clock label={copy.clock} className={styles.clock} />
            <MotionSwitch lang={lang} className={styles.motion} />
            {langLink}
            {resumeUrl ? (
              <ButtonLink
                href={resumeUrl}
                variant="primary"
                size="small"
                className={styles.cvDesktop}
                download={copy.cvFile}
                onClick={() => track('cv_download', { from: 'header' })}
              >
                <Icon name="download" size={16} data-motion="down" />
                {copy.cvShort}
              </ButtonLink>
            ) : null}
            {resumeUrl ? (
              <a
                href={resumeUrl}
                download={copy.cvFile}
                className={styles.cvMobile}
                aria-label={copy.cv}
                onClick={() => track('cv_download', { from: 'header-mobile' })}
              >
                <Icon name="download" size={16} />
                {copy.cvShort}
              </a>
            ) : null}
            <button
              ref={menuButton}
              type="button"
              className={styles.menuButton}
              aria-expanded={open}
              aria-controls="site-menu"
              aria-label={open ? copy.menu.close : copy.menu.open}
              onClick={() => setOpen((value) => !value)}
            >
              <Icon name={open ? 'close' : 'menu'} size={22} />
            </button>
          </div>
        </div>
      </header>

      {open ? (
        <div id="site-menu" className={styles.sheet} data-hour="night" role="dialog" aria-modal="true" aria-label={copy.menu.title}>
          <ul className={styles.sheetList}>
            {[{ key: '0', href: home, label: copy.nav.home }, ...items].map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={styles.sheetLink}
                  aria-current={(item.href === home ? pathname === home : isActive(item.href)) ? 'page' : undefined}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
          <div className={styles.sheetFoot}>
            {resumeUrl ? (
              <ButtonLink href={resumeUrl} variant="primary" download={copy.cvFile} onClick={() => track('cv_download', { from: 'menu' })}>
                <Icon name="download" size={18} data-motion="down" />
                {copy.cv}
              </ButtonLink>
            ) : null}
            {langLink}
            <Clock label={copy.clock} />
          </div>
          <Preferences lang={lang} className={styles.sheetPrefs} />
        </div>
      ) : null}
    </>
  );
}
