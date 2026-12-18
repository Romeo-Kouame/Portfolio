'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';
import { Icon } from '@/components/ui/Icon';
import type { HeaderCopy } from '@/lib/copy';
import { pageName, whatsappFrom } from '@/lib/contact';
import { localePath, publicPath } from '@/lib/i18n';
import { track } from '@/lib/track';
import type { Lang } from '@/lib/types';
import type { RailSection } from './Rail';
import styles from './Dock.module.css';

interface Props {
  lang: Lang;
  copy: HeaderCopy;
  name: string;
  sections: RailSection[];
  resumeUrl?: string;
  whatsapp?: string;
}

/**
 * Phones and tablets: the three ways to reach Roméo, kept at hand along the
 * bottom once the first screen is read. It steps aside at the contact form,
 * and while a keyboard is open. Tablets add the sections, as icons.
 */
export function Dock({ lang, copy, name, sections, resumeUrl, whatsapp }: Props) {
  const ref = useRef<HTMLElement>(null);
  const pathname = publicPath(usePathname() || '/');
  const home = localePath(lang, '/');
  const onHome = pathname === home;

  useEffect(() => {
    const dock = ref.current;
    if (!dock) return undefined;
    const wide = matchMedia('(min-width: 64rem)');
    const contact = document.getElementById('contact');
    let atContact = false;
    let typing = false;
    let frame = 0;
    let lastY = window.scrollY;
    let goingDown = false;
    let settle = 0;

    const update = () => {
      frame = 0;
      const y = window.scrollY;
      // Out of the way while reading down; back as soon as the reader scrolls up.
      if (Math.abs(y - lastY) > 6) {
        goingDown = y > lastY;
        lastY = y;
      }
      const first = onHome ? window.innerHeight * 0.6 : 240;
      const keyboard = window.visualViewport ? window.visualViewport.height < window.innerHeight * 0.75 : false;
      const hide = wide.matches || y < first || atContact || typing || keyboard || goingDown;
      // Two screens down, the way back up joins the bar.
      dock.toggleAttribute('data-far', y > window.innerHeight * 2);
      dock.toggleAttribute('data-hidden', hide);
      dock.inert = hide;
    };
    const later = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    // Once the reader stops, the bar comes back: it only steps aside while the page moves.
    const onScroll = () => {
      later();
      window.clearTimeout(settle);
      settle = window.setTimeout(() => {
        goingDown = false;
        later();
      }, 700);
    };
    const onFocus = (event: FocusEvent) => {
      const target = event.target as HTMLElement | null;
      typing = event.type === 'focusin' && !!target?.matches('input, textarea, select, [contenteditable]');
      later();
    };

    const observer = contact
      ? new IntersectionObserver(([entry]) => {
          atContact = entry.isIntersecting;
          later();
        })
      : null;
    if (contact) observer?.observe(contact);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.visualViewport?.addEventListener('resize', later);
    document.addEventListener('focusin', onFocus);
    document.addEventListener('focusout', onFocus);
    wide.addEventListener('change', later);
    update();
    return () => {
      observer?.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.clearTimeout(settle);
      window.visualViewport?.removeEventListener('resize', later);
      document.removeEventListener('focusin', onFocus);
      document.removeEventListener('focusout', onFocus);
      wide.removeEventListener('change', later);
      cancelAnimationFrame(frame);
    };
  }, [onHome, pathname]);

  // The contact page is the form itself: nothing to keep at hand there.
  if (pathname === localePath(lang, '/contact')) return null;
  const talk = onHome ? '#contact' : localePath(lang, '/contact');
  const text = { plain: copy.rail.whatsappText, about: copy.rail.whatsappAbout };

  return (
    <nav ref={ref} className={styles.dock} aria-label={copy.rail.dock} data-hidden="" data-print="hide">
      {onHome ? (
        <ul className={styles.sections}>
          {sections.map((section) => (
            <li key={section.id}>
              <a className={styles.round} href={`#${section.id}`} aria-label={section.label} title={section.label}>
                <Icon name={section.icon} size={20} />
              </a>
            </li>
          ))}
        </ul>
      ) : null}
      <a className={styles.talk} href={talk} data-track="talk_clicked" data-track-props='{"from":"dock"}'>
        <Icon name="arrowUpRight" size={18} />
        {copy.folio.talk}
      </a>
      {resumeUrl ? (
        <a
          className={styles.round}
          href={resumeUrl}
          download={copy.cvFile}
          aria-label={copy.cv}
          title={copy.cv}
          data-track="cv_download"
          data-track-props='{"from":"dock"}'
        >
          <Icon name="download" size={20} />
        </a>
      ) : null}
      {whatsapp ? (
        <a
          className={styles.round}
          href={whatsappFrom(whatsapp, text)}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={copy.rail.whatsapp}
          title={copy.rail.whatsapp}
          onClick={(event) => {
            // The first line names the page it is sent from.
            event.currentTarget.href = whatsappFrom(whatsapp, text, onHome ? '' : pageName(document.title, name));
            track('whatsapp', { from: 'dock' });
          }}
        >
          <Icon name="whatsapp" size={20} />
        </a>
      ) : null}
      <a className={`${styles.round} ${styles.up}`} href="#top" aria-label={copy.folio.up} title={copy.folio.up}>
        <Icon name="arrowUp" size={20} />
      </a>
    </nav>
  );
}
