'use client';

import { useEffect, useRef, useState, type CSSProperties } from 'react';
import styles from './Timeline.module.css';

export interface TimelineEntry {
  id: string;
  year: string;
  period: string;
  title: string;
  place: string;
  details?: string[];
  tech?: string[];
}

export interface TimelineGroup {
  id: string;
  title: string;
  entries: TimelineEntry[];
}

/** Experience and education, with the year of the entry being read rolling alongside. */
export function Timeline({ groups }: { groups: TimelineGroup[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const first = groups[0]?.entries[0]?.id || '';
  const [active, setActive] = useState(first);

  useEffect(() => {
    const items = ref.current?.querySelectorAll<HTMLElement>('[data-entry]');
    if (!items) return undefined;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) if (entry.isIntersecting) setActive((entry.target as HTMLElement).dataset.entry || '');
      },
      // A thin line a little above the middle of the screen.
      { rootMargin: '-42% 0px -57% 0px' },
    );
    items.forEach((item) => observer.observe(item));
    return () => observer.disconnect();
  }, []);

  const year = groups.flatMap((group) => group.entries).find((entry) => entry.id === active)?.year || '';

  return (
    <div ref={ref} className={styles.timeline}>
      <div className={styles.side} aria-hidden="true">
        <div className={styles.year}>
          {Array.from(year).map((digit, i) => (
            <span key={i} className={styles.wheel} style={{ '--digit': Number(digit) || 0 } as CSSProperties}>
              <span className={styles.digits}>
                {Array.from({ length: 10 }, (_, n) => (
                  <span key={n}>{n}</span>
                ))}
              </span>
            </span>
          ))}
        </div>
      </div>
      <div className={styles.groups}>
        {groups.map((group) => (
          <section key={group.id} aria-labelledby={`${group.id}-title`}>
            <h3 id={`${group.id}-title`} className={styles.groupTitle}>
              {group.title}
            </h3>
            <ol>
              {group.entries.map((entry) => (
                <li key={entry.id} className={styles.entry} data-entry={entry.id} data-active={entry.id === active}>
                  <p className={styles.period}>{entry.period}</p>
                  <h4 className={styles.title}>{entry.title}</h4>
                  <p className={styles.place}>{entry.place}</p>
                  {entry.details?.map((line) => (
                    <p key={line} className={styles.detail}>
                      {line}
                    </p>
                  ))}
                  {entry.tech?.length ? <p className={styles.tech}>{entry.tech.join(', ')}</p> : null}
                </li>
              ))}
            </ol>
          </section>
        ))}
      </div>
    </div>
  );
}
