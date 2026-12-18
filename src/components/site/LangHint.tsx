'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';
import { Icon } from '@/components/ui/Icon';
import { switchLangPath } from '@/lib/i18n';
import styles from './LangHint.module.css';

const KEY = 'lang-hint';

/**
 * On a French page, a browser set to English gets one quiet offer of the
 * English version, written in English. Closed or followed, it never comes back.
 */
export function LangHint() {
  const pathname = usePathname();
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = box.current;
    if (!node) return undefined;
    let dismissed = false;
    try {
      dismissed = localStorage.getItem(KEY) === 'off';
    } catch {
      dismissed = true;
    }
    const first = (navigator.languages?.[0] || navigator.language || '').toLowerCase();
    if (dismissed || !first.startsWith('en')) return undefined;
    // After the opening has played, so it does not fight the first look.
    const timer = window.setTimeout(() => node.removeAttribute('hidden'), 2500);
    return () => window.clearTimeout(timer);
  }, []);

  const forget = () => {
    try {
      localStorage.setItem(KEY, 'off');
    } catch {
      // Private browsing: it may come back next visit, nothing worse.
    }
    box.current?.setAttribute('hidden', '');
  };

  return (
    <div ref={box} className={styles.hint} role="region" aria-label="English version" lang="en" hidden data-print="hide">
      <p>This portfolio is also in English.</p>
      <Link className={styles.go} href={switchLangPath(pathname, 'en')} onClick={forget} hrefLang="en">
        Read in English
        <Icon name="arrowRight" size={16} />
      </Link>
      <button type="button" className={styles.close} onClick={forget} aria-label="Close">
        <Icon name="close" size={16} />
      </button>
    </div>
  );
}
