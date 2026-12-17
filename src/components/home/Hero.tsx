import Link from 'next/link';
import type { ReactNode } from 'react';
import { Model, Piece } from '@/components/brick/Model';
import { HERO_SCENE } from '@/components/brick/scenes';
import { Icon } from '@/components/ui/Icon';
import type { Part } from '@/lib/parts';
import styles from './Hero.module.css';

interface Props {
  tagline: string;
  name: string;
  role: string;
  availability: string;
  busy: boolean;
  /** The CV, the red piece: pointing at it seats the piece in the drawing. */
  cv: ReactNode;
  write: ReactNode;
  parts: Part[];
  partsTitle: string;
  partsHint: string;
  allParts: { href: string; label: string };
  steps: { href: string; label: string }[];
  stepsLabel: string;
}

/**
 * Step one of the book. The promise beside a giant 1, who is speaking and the
 * CV below it, the parts of the set in their call-out, and in the middle the
 * first model with its new red piece coming down to its seat.
 */
export function Hero({ tagline, name, role, availability, busy, cv, write, parts, partsTitle, partsHint, allParts, steps, stepsLabel }: Props) {
  return (
    <section className={styles.hero} data-field="sky" data-studs="" data-seat-host="" aria-labelledby="hero-title">
      <div className={`container ${styles.grid}`}>
        <div className={styles.lead}>
          <span className={styles.numeral} aria-hidden="true">
            1
          </span>
          <h1 id="hero-title" className={styles.title}>
            {tagline}
          </h1>
        </div>

        <div className={styles.identity}>
          <p className={styles.name}>{name}</p>
          <p className={styles.role}>{role}</p>
          <p className={styles.status} data-busy={busy}>
            <span className={styles.stud} aria-hidden="true" />
            {availability}
          </p>
          <div className={styles.actions}>
            <span data-seat-trigger="">{cv}</span>
            {write}
          </div>
        </div>

        <div className={styles.scene}>
          <Model bricks={HERO_SCENE} unit={28} lift={4} play="load" className={styles.model} />
          <div className={styles.track}>
            <ol className={styles.dots} aria-label={stepsLabel}>
              {steps.map((step, i) => (
                <li key={step.href}>
                  <a href={step.href} className={styles.dot} aria-current={i === 0 ? 'step' : undefined}>
                    <span className="visually-hidden">{step.label}</span>
                  </a>
                </li>
              ))}
            </ol>
            <span className={styles.trackCount} aria-hidden="true">
              1 / {steps.length}
            </span>
          </div>
        </div>

        {parts.length > 0 ? (
          <aside className={styles.parts} aria-labelledby="parts-title">
            <h2 id="parts-title" className={styles.partsTitle}>
              {partsTitle}
            </h2>
            <ul className={styles.partsList}>
              {parts.map((part) => (
                <li key={part.key} className={styles.part} data-part={part.key}>
                  <Piece color={part.color} className={styles.piece} />
                  <span className={styles.partName}>{part.name}</span>
                  <span className={styles.count}>×{part.count}</span>
                </li>
              ))}
            </ul>
            <p className={styles.hint}>{partsHint}</p>
            <Link href={allParts.href} className={styles.all}>
              {allParts.label}
              <Icon name="arrowRight" size={18} />
            </Link>
          </aside>
        ) : null}
      </div>
    </section>
  );
}
