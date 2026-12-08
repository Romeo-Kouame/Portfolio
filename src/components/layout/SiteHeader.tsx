'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Icon } from '@/components/ui/Icon';
import { ButtonLink } from '@/components/ui/Button';
import { getCopy } from '@/lib/copy';
import { localePath, switchLangPath } from '@/lib/i18n';
import { track } from '@/lib/track';
import type { Lang } from '@/lib/types';
import { Clock } from './Clock';
import { Mark } from './Mark';
import { Preferences } from './Preferences';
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
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [openedAt, setOpenedAt] = useState(pathname);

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

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Number keys open the pages, like the numbered menu of a USSD code.
  useEffect(() => {
    const targets: Record<string, string> = { '0': home };
    for (const item of items) targets[item.key] = item.href;
    const onKey = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
      const target = event.target as HTMLElement | null;
      if (target && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName))) return;
      const href = targets[event.key];
      if (href) router.push(href);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang, router]);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event: KeyboardEvent) => event.key === 'Escape' && setOpen(false);
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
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
      <header className={styles.header} data-scrolled={scrolled || open} data-print="hide">
        <div className={`container ${styles.inner}`}>
          <Link href={home} className={styles.brand} aria-current={pathname === home ? 'page' : undefined}>
            <Mark />
            <span>{name}</span>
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
                <span className={styles.key} aria-hidden="true">
                  {item.key}
                </span>
                {item.label}
              </Link>
            ))}
          </nav>

          <div className={styles.tools}>
            <Clock label={copy.clock} className={styles.clock} />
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
            <button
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
        <div id="site-menu" className={styles.sheet} role="dialog" aria-modal="true" aria-label={copy.menu.title}>
          <ul className={styles.sheetList}>
            {[{ key: '0', href: home, label: copy.nav.home }, ...items].map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={styles.sheetLink}
                  aria-current={(item.href === home ? pathname === home : isActive(item.href)) ? 'page' : undefined}
                >
                  <span className={styles.key} aria-hidden="true">
                    {item.key}
                  </span>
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
