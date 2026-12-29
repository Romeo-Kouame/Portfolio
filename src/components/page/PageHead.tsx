import Link from 'next/link';
import type { ReactNode } from 'react';
import { Model, type BrickSpec } from '@/components/brick/Model';
import styles from './PageHead.module.css';

interface Crumb {
  href?: string;
  label: string;
}

interface Props {
  title: string;
  intro?: ReactNode;
  /** The sheet the page opens on. */
  field?: 'sky' | 'paper' | 'yellow';
  /** The drawing beside the title; its new piece comes down on arrival. */
  scene?: BrickSpec[];
  /** On a phone, no drawing: what the page lists starts higher. */
  compact?: boolean;
  /** A breadcrumb trail; the last item is the current page. */
  crumbs?: { label: string; items: Crumb[] };
  children?: ReactNode;
}

/** The opening of an inner page: a big title on its sheet, and a model being built beside it. */
export function PageHead({ title, intro, field = 'sky', scene, compact, crumbs, children }: Props) {
  return (
    <header className={styles.head} data-field={field} data-studs="">
      <div className={`container ${styles.inner}`} data-scene={scene ? '' : undefined} data-compact={compact ? '' : undefined}>
        <div className={styles.copy}>
          {crumbs ? (
            <nav aria-label={crumbs.label} className={styles.trail}>
              <ol>
                {crumbs.items.map((item, i) => (
                  <li key={`${item.label}-${i}`}>{item.href ? <Link href={item.href}>{item.label}</Link> : <span aria-current="page">{item.label}</span>}</li>
                ))}
              </ol>
            </nav>
          ) : null}
          <h1 className={styles.title}>{title}</h1>
          {intro ? <p className={styles.intro}>{intro}</p> : null}
          {children}
        </div>
        {scene ? (
          <div className={styles.figure}>
            <Model bricks={scene} unit={24} lift={2.2} play="load" />
          </div>
        ) : null}
      </div>
    </header>
  );
}
