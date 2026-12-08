import Link from 'next/link';
import type { ReactNode } from 'react';
import { Icon } from '@/components/ui/Icon';
import { SplitTitle } from '@/components/motion/SplitTitle';
import styles from './PageHead.module.css';

interface Crumb {
  href?: string;
  label: string;
}

interface Props {
  title: string;
  intro?: ReactNode;
  back?: { href: string; label: string };
  /** A breadcrumb trail; the last item is the current page. */
  crumbs?: { label: string; items: Crumb[] };
  children?: ReactNode;
}

export function PageHead({ title, intro, back, crumbs, children }: Props) {
  return (
    <header className={`container ${styles.head}`}>
      {crumbs ? (
        <nav aria-label={crumbs.label} className={styles.trail}>
          <ol>
            {crumbs.items.map((item, i) => (
              <li key={`${item.label}-${i}`}>{item.href ? <Link href={item.href}>{item.label}</Link> : <span aria-current="page">{item.label}</span>}</li>
            ))}
          </ol>
        </nav>
      ) : back ? (
        <Link className={styles.crumb} href={back.href}>
          <Icon name="arrowLeft" size={18} />
          {back.label}
        </Link>
      ) : null}
      <h1 className={styles.title}>
        <SplitTitle text={title} />
      </h1>
      {intro ? <p className={styles.intro}>{intro}</p> : null}
      {children}
    </header>
  );
}
