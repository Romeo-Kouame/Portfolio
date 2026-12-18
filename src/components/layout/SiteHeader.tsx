'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { Icon, type IconName } from '@/components/ui/Icon';
import { ButtonLink } from '@/components/ui/Button';
import type { HeaderCopy } from '@/lib/copy';
import { localePath, switchLangPath } from '@/lib/i18n';
import { track } from '@/lib/track';
import type { Lang } from '@/lib/types';
import { Mark } from './Mark';
import { MotionSwitch, paintBrowserBar, Preferences } from './Preferences';
import styles from './SiteHeader.module.css';

interface Props {
  lang: Lang;
  copy: HeaderCopy;
  name: string;
  resumeUrl?: string;
}

export function SiteHeader({ lang, copy, name, resumeUrl }: Props) {
  const pathname = usePathname() || '/';
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [openedAt, setOpenedAt] = useState(pathname);
  const menuButton = useRef<HTMLButtonElement>(null);

  // Closing the menu when the page changes: adjust state while rendering.
  if (openedAt !== pathname) {
    setOpenedAt(pathname);
    setOpen(false);
  }

  const items: { key: string; href: string; label: string; icon: IconName }[] = [
    { key: '1', href: localePath(lang, '/projets'), label: copy.nav.projects, icon: 'set' },
    { key: '2', href: localePath(lang, '/parcours'), label: copy.nav.career, icon: 'stack' },
    { key: '3', href: localePath(lang, '/a-propos'), label: copy.nav.about, icon: 'person' },
    { key: '4', href: localePath(lang, '/contact'), label: copy.nav.contact, icon: 'mail' },
  ];
  const home = localePath(lang, '/');
  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  // Number keys open the pages: each key is the one the header link declares (aria-keyshortcuts).
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
      if (document.documentElement.dataset.keys === 'off' || !/^[0-4]$/.test(event.key)) return;
      const target = event.target as HTMLElement | null;
      if (target && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName))) return;
      const link = document.querySelector<HTMLAnchorElement>(`header a[aria-keyshortcuts="${event.key}"]`);
      if (link) router.push(link.pathname + link.search);
    };
    window.addEventListener('keydown', onKey);
    // From now on the header answers the keys, not the early script in the layout.
    document.documentElement.dataset.keysReady = '';
    return () => window.removeEventListener('keydown', onKey);
  }, [router]);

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
  const otherPath = switchLangPath(pathname, otherLang);
  const langLink = (
    <Link
      className={styles.lang}
      href={otherPath}
      hrefLang={otherLang}
      lang={otherLang}
      // The same place on the other page: the anchor (#etape-2...) is kept.
      onClick={(event) => {
        if (!window.location.hash || event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return;
        event.preventDefault();
        router.push(otherPath + window.location.hash);
      }}
    >
      <Icon name="language" size={18} />
      {copy.lang.short}
      <span className="visually-hidden"> — {copy.lang.switchTo}</span>
    </Link>
  );

  return (
    <>
      <header className={styles.header} data-field="sky" data-print="hide">
        <div className={`container ${styles.inner}`}>
          <Link href={home} className={styles.brand} aria-current={pathname === home ? 'page' : undefined} aria-keyshortcuts="0">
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
                <Icon name={item.icon} size={20} />
                {item.label}
              </Link>
            ))}
          </nav>

          <div className={styles.tools}>
            <MotionSwitch copy={copy.prefs} className={styles.square} />
            {langLink}
            {resumeUrl ? (
              <ButtonLink
                href={resumeUrl}
                variant="primary"
                size="small"
                className={styles.cv}
                download={copy.cvFile}
                aria-label={copy.cv}
                onClick={() => track('cv_download', { from: 'header' })}
              >
                <Icon name="download" size={18} data-motion="down" />
                {copy.cvShort}
              </ButtonLink>
            ) : null}
            <button
              ref={menuButton}
              type="button"
              className={`${styles.square} ${styles.menuButton}`}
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
        <div id="site-menu" className={styles.sheet} data-field="yellow" data-studs="" role="dialog" aria-modal="true" aria-label={copy.menu.title}>
          <ul className={styles.sheetList}>
            {[{ key: '0', href: home, label: copy.nav.home, icon: 'home' as IconName }, ...items].map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={styles.sheetLink}
                  aria-current={(item.href === home ? pathname === home : isActive(item.href)) ? 'page' : undefined}
                >
                  <Icon name={item.icon} size={28} />
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
          <div className={styles.sheetFoot}>
            {resumeUrl ? (
              <ButtonLink href={resumeUrl} variant="primary" download={copy.cvFile} onClick={() => track('cv_download', { from: 'menu' })}>
                <Icon name="download" size={20} data-motion="down" />
                {copy.cv}
              </ButtonLink>
            ) : null}
            {langLink}
          </div>
          <Preferences copy={copy.prefs} className={styles.sheetPrefs} />
        </div>
      ) : null}
    </>
  );
}
