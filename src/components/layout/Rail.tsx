'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { Icon, type IconName } from '@/components/ui/Icon';
import { announce } from '@/lib/announce';
import type { HeaderCopy } from '@/lib/copy';
import { localePath, publicPath, switchLangPath } from '@/lib/i18n';
import type { Lang } from '@/lib/types';
import { Clock } from './Clock';
import { paintBrowserBar, Preferences, setTheme, usePreference } from './Preferences';
import prefStyles from './Preferences.module.css';
import { openShortcuts } from './Shortcuts';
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
  /** A short fingerprint of the published projects: when it changes, the work section gets a dot. */
  projectsKey?: string;
}

// The inner pages that stand for a section of the home page, so the rail can mark where one is.
const PAGES: Record<string, string> = {
  '/parcours': 'parcours',
  '/projets': 'realisations',
  '/methode': 'methode',
  '/a-propos': 'a-propos',
  '/contact': 'contact',
  '/outils': 'outils',
};

const still = () => document.documentElement.dataset.motion === 'off' || matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Light or dark, the new colours spreading in a circle from the button that was pressed. */
function switchTheme(next: 'light' | 'dark', from: HTMLElement) {
  const apply = () => setTheme(next);
  if (still() || typeof document.startViewTransition !== 'function') {
    apply();
    return;
  }
  const box = from.getBoundingClientRect();
  const x = box.left + box.width / 2;
  const y = box.top + box.height / 2;
  const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  const root = document.documentElement;
  root.dataset.themeSwitch = '';
  const transition = document.startViewTransition(apply);
  transition.ready
    .then(() =>
      root.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
        { duration: 600, easing: 'cubic-bezier(0.16, 1, 0.3, 1)', pseudoElement: '::view-transition-new(root)' },
      ),
    )
    .catch(() => undefined);
  transition.finished.finally(() => delete root.dataset.themeSwitch);
}

/** The section crossing the middle of the screen, and how far into it the reader is. */
function readingAt(ids: string[]): { id: string; ratio: number } | null {
  const middle = innerHeight * 0.45;
  for (const id of ids) {
    const box = document.getElementById(id)?.getBoundingClientRect();
    if (box && box.top <= middle && box.bottom > middle) return { id, ratio: (middle - box.top) / Math.max(1, box.height) };
  }
  return null;
}

/**
 * The column on the right edge of wide screens, in groups: the Abidjan time; settings,
 * theme and language; one button per section of the home page, with a marker that slides
 * to the one being read; back to the top, ringed by how far the page has been read. The CV,
 * WhatsApp and the e-mail stay on the portrait card and in the contact section. Number keys lead to the sections that declare one, the
 * comma opens the settings.
 */
export function Rail({ lang, copy, sections, projectsKey }: Props) {
  const pathname = publicPath(usePathname() || '/');
  const router = useRouter();
  const home = localePath(lang, '/');
  const onHome = pathname === home;
  const local = lang === 'en' ? pathname.replace(/^\/en(?=\/|$)/, '') || '/' : pathname;
  const page = PAGES[local] ?? (local.startsWith('/projets/') ? 'realisations' : '');
  const dark = usePreference('theme', 'dark') !== 'light';
  const [hint, setHint] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const nav = useRef<HTMLUListElement>(null);
  const gear = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const themeButton = useRef<HTMLButtonElement>(null);
  const langLink = useRef<HTMLAnchorElement>(null);
  const upTip = useRef<HTMLSpanElement>(null);

  // Which section is being read: set straight on the links, so the rail is not drawn again for it.
  useEffect(() => {
    const list = nav.current;
    if (!onHome || !list) return undefined;
    const host = list.parentElement ?? list;
    const links = [...list.querySelectorAll<HTMLAnchorElement>('a[data-section]')];
    let at = -1;
    const mark = (id: string) => {
      const index = links.findIndex((link) => link.dataset.section === id);
      if (index < 0) return;
      // A long jump takes the marker a little longer than the next section down.
      host.style.setProperty('--travel', `${Math.min(0.8, 0.3 + 0.1 * Math.abs(index - Math.max(0, at))).toFixed(2)}s`);
      at = index;
      host.style.setProperty('--at', String(index));
      for (const link of links) document.getElementById(link.dataset.section ?? '')?.toggleAttribute('data-reading', link.dataset.section === id);
      if (id === 'realisations') window.dispatchEvent(new Event('projects:seen'));
      host.dataset.current = id;
      for (const link of links) {
        if (link.dataset.section === id) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      }
    };
    const targets = sections.map((section) => document.getElementById(section.id)).filter((el): el is HTMLElement => Boolean(el));
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) if (entry.isIntersecting) mark(entry.target.id);
      },
      { rootMargin: '-45% 0px -50% 0px' },
    );
    targets.forEach((target) => observer.observe(target));
    return () => {
      observer.disconnect();
      delete host.dataset.current;
      links.forEach((link) => {
        link.removeAttribute('aria-current');
        document.getElementById(link.dataset.section ?? '')?.removeAttribute('data-reading');
      });
    };
  }, [onHome, sections]);

  // How far the page has been read (the ring around "back to the top"), whether the top is
  // still in view (the button then hides), and whether the reader is scrolling fast (the rail
  // then steps back, so it does not pull the eye).
  useEffect(() => {
    const element = root.current;
    if (!element) return undefined;
    let frame = 0;
    let lastY = scrollY;
    let lastAt = performance.now();
    let calm = 0;
    const update = () => {
      frame = 0;
      const y = scrollY;
      const now = performance.now();
      const room = document.documentElement.scrollHeight - innerHeight;
      const read = room > 0 ? y / room : 0;
      element.style.setProperty('--read', read.toFixed(3));
      if (upTip.current) upTip.current.dataset.read = `${Math.round(read * 100)} %`;
      element.toggleAttribute('data-top', y < innerHeight * 0.6);
      const speed = Math.abs(y - lastY) / Math.max(1, now - lastAt);
      lastY = y;
      lastAt = now;
      if (speed > 2.2) {
        element.dataset.fast = '';
        window.clearTimeout(calm);
        calm = window.setTimeout(() => delete element.dataset.fast, 260);
      }
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      cancelAnimationFrame(frame);
      window.clearTimeout(calm);
    };
  }, [pathname]);

  // The settings open beside the gear, their pointer on it, and stay inside the screen.
  useEffect(() => {
    const element = panel.current;
    const button = gear.current;
    if (!element || !button) return undefined;
    const place = (event: Event) => {
      if ((event as ToggleEvent).newState !== 'open') return;
      const box = button.getBoundingClientRect();
      const center = box.top + box.height / 2;
      const top = Math.max(16, Math.min(center - 30, innerHeight - element.offsetHeight - 16));
      element.style.top = `${top}px`;
      element.style.setProperty('--pointer', `${center - top}px`);
    };
    element.addEventListener('toggle', place);
    return () => element.removeEventListener('toggle', place);
  }, []);

  // New work since the last visit: a dot on the work section, until it has been seen.
  useEffect(() => {
    if (!projectsKey) return undefined;
    let seen: string | null = null;
    try {
      seen = localStorage.getItem('projects-seen');
      // A first visit has seen nothing yet: everything is new, so nothing is marked.
      if (seen === null) localStorage.setItem('projects-seen', projectsKey);
    } catch {
      return undefined;
    }
    const link = nav.current?.querySelector<HTMLAnchorElement>('a[data-section="realisations"]');
    if (!link || seen === null || seen === projectsKey) return undefined;
    link.dataset.new = '';
    const done = () => {
      delete link.dataset.new;
      try {
        localStorage.setItem('projects-seen', projectsKey);
      } catch {
        // ignored
      }
    };
    if (!onHome && page === 'realisations') done();
    window.addEventListener('projects:seen', done);
    return () => {
      window.removeEventListener('projects:seen', done);
      delete link.dataset.new;
    };
  }, [projectsKey, onHome, page]);

  // On a first visit the names of the sections show for a moment, to teach the icons.
  useEffect(() => {
    const list = nav.current;
    if (!list || !matchMedia('(pointer: fine)').matches) return undefined;
    try {
      if (localStorage.getItem('rail-peek')) return undefined;
      localStorage.setItem('rail-peek', '1');
    } catch {
      return undefined;
    }
    const host = list.parentElement ?? list;
    const show = window.setTimeout(() => (host.dataset.peek = ''), 1500);
    const hide = window.setTimeout(() => delete host.dataset.peek, 3700);
    return () => {
      window.clearTimeout(show);
      window.clearTimeout(hide);
      delete host.dataset.peek;
    };
  }, []);

  // A first visit with a mouse and a keyboard hears of the shortcuts once, a few seconds in.
  useEffect(() => {
    if (document.documentElement.dataset.keys === 'off' || !matchMedia('(pointer: fine)').matches) return undefined;
    try {
      if (localStorage.getItem('keys-hint')) return undefined;
      localStorage.setItem('keys-hint', '1');
    } catch {
      return undefined;
    }
    const show = window.setTimeout(() => setHint(true), 6000);
    const hide = window.setTimeout(() => setHint(false), 15000);
    return () => {
      window.clearTimeout(show);
      window.clearTimeout(hide);
    };
  }, []);

  // Number keys lead where the rail link that declares them leads; the comma opens the settings.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
      if (document.documentElement.dataset.keys === 'off') return;
      const target = event.target as HTMLElement | null;
      if (target && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName))) return;
      if (event.key === ',' && matchMedia('(min-width: 64rem)').matches) {
        event.preventDefault();
        panel.current?.showPopover();
        panel.current?.querySelector<HTMLElement>('button[role="switch"]')?.focus();
        return;
      }
      // T: light or dark. L: the other language. J and K: the next and the previous section.
      const key = event.key.toLowerCase();
      if (key === 't' && themeButton.current) {
        event.preventDefault();
        themeButton.current.click();
        return;
      }
      if (key === 'l' && langLink.current) {
        event.preventDefault();
        langLink.current.click();
        return;
      }
      if ((key === 'j' || key === 'k') && sectionIds.length) {
        const here = readingAt(sectionIds);
        const index = here ? sectionIds.indexOf(here.id) : -1;
        const next = document.getElementById(sectionIds[Math.max(0, Math.min(sectionIds.length - 1, index + (key === 'j' ? 1 : -1)))] ?? '');
        if (next) {
          event.preventDefault();
          next.scrollIntoView({ behavior: still() ? 'instant' : 'smooth' });
        }
        return;
      }
      if (!/^[0-9]$/.test(event.key)) return;
      const link = document.querySelector<HTMLAnchorElement>(`[data-keynav] a[aria-keyshortcuts="${event.key}"]`);
      if (link) router.push(link.pathname + link.search + link.hash);
    };
    const sectionIds = sections.map((section) => section.id).filter((id) => document.getElementById(id));
    window.addEventListener('keydown', onKey);
    // From now on the rail answers the keys, not the early script in the layout.
    document.documentElement.dataset.keysReady = '';
    return () => window.removeEventListener('keydown', onKey);
  }, [router, sections, pathname]);

  // After a change of language, back to the same point of the same section.
  useEffect(() => {
    let saved: { id: string; ratio: number } | null = null;
    try {
      saved = JSON.parse(sessionStorage.getItem('lang-at') || 'null');
      sessionStorage.removeItem('lang-at');
    } catch {
      saved = null;
    }
    if (!saved || location.hash !== `#${saved.id}`) return;
    const target = document.getElementById(saved.id);
    if (!target) return;
    const { ratio } = saved;
    requestAnimationFrame(() => {
      const box = target.getBoundingClientRect();
      window.scrollTo({ top: scrollY + box.top + ratio * box.height - innerHeight * 0.45, behavior: 'instant' });
    });
  }, [pathname]);

  useEffect(paintBrowserBar, [pathname, dark]);

  const otherLang: Lang = lang === 'fr' ? 'en' : 'fr';
  const otherPath = switchLangPath(pathname, otherLang);
  const hrefOf = (id: string) => (onHome ? `#${id}` : `${home}#${id}`);

  const group = (index: number) => ({ '--i': index }) as CSSProperties;

  return (
    <div ref={root} id="rail" tabIndex={-1} className={styles.rail} data-print="hide" data-top="">
      <div className={styles.column} role="group" aria-label={copy.rail.label}>
        <div className={styles.group} style={group(1)}>
          <Clock
            label={copy.clock}
            lang={lang}
            withDate={false}
            className={styles.clock}
            office={{ tip: copy.rail.clockTip, open: copy.rail.office, closed: copy.rail.offHours, tipClassName: styles.tip }}
          />
          <p className={styles.hint} role="status">
            {hint ? copy.rail.keysHint : ''}
          </p>
          <button ref={gear} type="button" className={styles.round} popoverTarget="settings" aria-label={copy.folio.settings} aria-keyshortcuts=",">
            <Icon name="gear" size={18} />
            <span className={styles.tip} aria-hidden="true">
              {copy.folio.settings}
              <kbd>,</kbd>
            </span>
          </button>
          <button
            ref={themeButton}
            type="button"
            aria-keyshortcuts="t"
            className={`${styles.round} ${styles.theme}`}
            onClick={(event) => {
              switchTheme(dark ? 'light' : 'dark', event.currentTarget);
              announce(copy.rail.themeNow.replace('{theme}', (dark ? copy.prefs.light : copy.prefs.dark).toLowerCase()));
            }}
            aria-label={dark ? copy.folio.toLight : copy.folio.toDark}
          >
            <Icon key={dark ? 'sun' : 'moon'} name={dark ? 'sun' : 'moon'} size={18} />
            <span className={styles.tip} aria-hidden="true">
              {dark ? copy.folio.toLight : copy.folio.toDark}
              <kbd>T</kbd>
              <small>{copy.rail.themeNow.replace('{theme}', (dark ? copy.prefs.dark : copy.prefs.light).toLowerCase())}</small>
            </span>
          </button>
          <Link
            ref={langLink}
            aria-keyshortcuts="l"
            className={`${styles.round} ${styles.lang}`}
            href={otherPath}
            hrefLang={otherLang}
            lang={otherLang}
            // The same point of the same section on the other page.
            onClick={(event) => {
              if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return;
              const at = readingAt(sections.map((section) => section.id));
              if (!at) return;
              event.preventDefault();
              try {
                sessionStorage.setItem('lang-at', JSON.stringify(at));
              } catch {
                // Without storage, the section alone is kept.
              }
              router.push(`${otherPath}#${at.id}`);
            }}
          >
            {/* The visible code first, so the spoken name begins with what is seen. */}
            <span className={styles.code}>{copy.lang.short}</span>
            <span className="visually-hidden"> – {copy.lang.switchTo}</span>
            <span className={styles.tip} aria-hidden="true">
              {copy.lang.switchTo}
              <kbd>L</kbd>
            </span>
          </Link>
        </div>

        <div
          id="settings"
          ref={panel}
          popover="auto"
          className={styles.popover}
          role="dialog"
          aria-labelledby="settings-title"
          onKeyDown={(event) => event.stopPropagation()}
        >
          <div className={styles.popHead}>
            <p id="settings-title" className={styles.popTitle}>
              {copy.folio.settings}
            </p>
            <button type="button" className={styles.popClose} popoverTarget="settings" popoverTargetAction="hide" aria-label={copy.rail.close}>
              <Icon name="close" size={16} />
            </button>
          </div>
          <Preferences copy={copy.prefs} theme="auto" withKeys />
          <button type="button" className={prefStyles.more} onClick={openShortcuts} aria-keyshortcuts="?">
            {copy.shortcutsOpen}
            <kbd className={prefStyles.key}>?</kbd>
          </button>
        </div>

        <nav
          className={`${styles.nav} ${styles.group}`}
          style={group(2)}
          aria-label={copy.folio.sectionsLabel}
          data-keynav=""
          data-inner={onHome ? undefined : ''}
        >
          <ul ref={nav}>
            {sections.map((section, index) => (
              <li key={section.id} style={{ '--n': index } as CSSProperties}>
                <a
                  className={styles.navLink}
                  href={hrefOf(section.id)}
                  data-section={section.id}
                  data-here={!onHome && page === section.id ? '' : undefined}
                  aria-keyshortcuts={section.shortcut}
                  aria-label={onHome ? section.label : `${copy.rail.homeOf} ${section.label}`}
                >
                  <Icon name={section.icon} size={18} />
                  <span className={styles.tip} aria-hidden="true">
                    {onHome ? null : <span className={styles.tipHome}>{copy.rail.homeOf}</span>}
                    {section.label}
                    {section.id === 'realisations' ? <small className={styles.freshNote}>{copy.rail.fresh}</small> : null}
                    {section.shortcut ? <kbd>{section.shortcut}</kbd> : null}
                  </span>
                </a>
              </li>
            ))}
          </ul>
          <span className={styles.marker} aria-hidden="true" />
        </nav>

        <a className={`${styles.round} ${styles.up}`} href="#top" aria-label={copy.folio.up} style={group(3)}>
          <svg className={styles.ring} viewBox="0 0 40 40" aria-hidden="true">
            <circle cx="20" cy="20" r="18.5" pathLength="1" />
          </svg>
          <Icon name="arrowUp" size={18} />
          <span ref={upTip} className={`${styles.tip} ${styles.upTip}`} aria-hidden="true">
            {copy.folio.up}
          </span>
        </a>
      </div>
    </div>
  );
}
