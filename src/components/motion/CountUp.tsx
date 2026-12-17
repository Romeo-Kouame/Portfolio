'use client';

import { useEffect, useRef, type CSSProperties } from 'react';
import styles from './motion.module.css';

/** A figure that rises into place, digit by digit. It never shows a value that isn't the real one. */
export function CountUp({ value }: { value: string }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        el.dataset.seen = '';
      },
      { threshold: 0.6 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <>
      <span ref={ref} className={styles.figure} aria-hidden="true">
        {Array.from(value).map((char, i) => (
          <span key={i} style={{ '--i': i } as CSSProperties}>
            {char}
          </span>
        ))}
      </span>
      <span className="visually-hidden">{value}</span>
    </>
  );
}
