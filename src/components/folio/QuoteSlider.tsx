'use client';

import { useState } from 'react';
import { Icon } from '@/components/ui/Icon';
import styles from './QuoteSlider.module.css';

interface Props {
  items: { quote: string; name: string; role: string }[];
  prev: string;
  next: string;
}

/** One testimonial at a time, with its place in the series and two arrows. */
export function QuoteSlider({ items, prev, next }: Props) {
  const [index, setIndex] = useState(0);
  const total = items.length;
  const item = items[index];
  const go = (step: number) => setIndex((value) => (value + step + total) % total);

  return (
    <div className={styles.slider}>
      <Icon name="quotes" size={40} className={styles.mark} />
      <figure key={index} className={styles.figure} aria-live="polite">
        <blockquote className={styles.quote}>{item.quote}</blockquote>
        <figcaption className={styles.by}>
          <span className={styles.name}>{item.name}</span>
          {item.role ? <span className={styles.role}>{item.role}</span> : null}
        </figcaption>
      </figure>
      {total > 1 ? (
        <div className={styles.controls}>
          <p className={styles.count}>
            {index + 1}/{total}
          </p>
          <div className={styles.arrows}>
            <button type="button" className={styles.arrow} onClick={() => go(-1)} aria-label={prev}>
              <Icon name="caretLeft" size={18} />
            </button>
            <button type="button" className={styles.arrow} onClick={() => go(1)} aria-label={next}>
              <Icon name="caretRight" size={18} />
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
