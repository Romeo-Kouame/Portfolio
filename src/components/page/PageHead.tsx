import Link from 'next/link';
import type { ReactNode } from 'react';
import { SplitTitle } from '@/components/motion/SplitTitle';
import { HeadSky } from '@/components/sky/HeadSky';
import type { Hour } from '@/lib/flight/skies';
import styles from './PageHead.module.css';

interface Crumb {
  href?: string;
  label: string;
}

interface Props {
  title: string;
  intro?: ReactNode;
  /** The time of day this page stands in. */
  hour: Hour;
  /** Bats in the sky; fewer where the page is there to be used. */
  flight?: number;
  /** A breadcrumb trail; the last item is the current page. */
  crumbs?: { label: string; items: Crumb[] };
  children?: ReactNode;
}

export function PageHead({ title, intro, hour, flight, crumbs, children }: Props) {
  return (
    <header className={styles.head} data-hour={hour} data-sky="">
      <HeadSky hour={hour} count={flight} />
      <div className={`container ${styles.inner}`}>
        {crumbs ? (
          <nav aria-label={crumbs.label} className={styles.trail}>
            <ol>
              {crumbs.items.map((item, i) => (
                <li key={`${item.label}-${i}`}>{item.href ? <Link href={item.href}>{item.label}</Link> : <span aria-current="page">{item.label}</span>}</li>
              ))}
            </ol>
          </nav>
        ) : null}
        <h1 className={styles.title}>
          <SplitTitle text={title} />
        </h1>
        {intro ? <p className={styles.intro}>{intro}</p> : null}
        {children}
      </div>
    </header>
  );
}
