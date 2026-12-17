'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useCallback, useEffect, useRef, ViewTransition, type CSSProperties } from 'react';
import { useMotionAllowed } from '@/components/motion/useMotionAllowed';
import { between, useScrollProgress } from '@/components/motion/useScrollProgress';
import { Icon } from '@/components/ui/Icon';
import { blurProps, canOptimize } from '@/lib/image';
import styles from './ProjectStack.module.css';

export interface StackedProject {
  slug: string;
  href: string;
  name: string;
  subtitle: string;
  summary: string;
  image: { url: string; alt: string; blur?: string };
}

interface Props {
  projects: StackedProject[];
  readLabel: string;
}

interface Parts {
  sheet: HTMLElement | null;
  screen: HTMLElement | null;
  shade: HTMLElement | null;
}

/** Full-height sheets that slide over one another, each a little closer to dawn. */
export function ProjectStack({ projects, readLabel }: Props) {
  const ref = useRef<HTMLOListElement>(null);
  const parts = useRef<Parts[]>([]);
  const allowed = useMotionAllowed();
  const liveRef = useRef(allowed);
  const total = projects.length;

  // Each frame of scroll moves the sheets directly: nothing re-renders.
  const paint = useCallback(
    (p: number) => {
      const span = 1 / Math.max(1, total - 1);
      parts.current.forEach(({ sheet, screen, shade }, index) => {
        const on = liveRef.current;
        const at = index * span;
        const last = index === total - 1;
        // While the next sheet climbs, this one steps back into the dark.
        const leave = (to: number) => (last ? 0 : between(p, at, at + span, 0, to));
        // The screen arrives tilted and settles flat when its sheet is in place.
        const settle = index === 0 ? 0 : between(p, at - span, at - span * 0.12, 1, 0);
        if (sheet) sheet.style.transform = on ? `scale(${1 - leave(0.1)})` : '';
        if (shade) shade.style.opacity = on ? String(leave(0.6)) : '';
        if (screen) screen.style.transform = on ? `perspective(1100px) translateY(${settle * 90}px) rotateX(${settle * 22}deg)` : '';
      });
    },
    [total],
  );
  const progress = useScrollProgress(ref, paint);

  useEffect(() => {
    liveRef.current = allowed;
    paint(progress.current);
  }, [allowed, paint, progress]);

  return (
    <ol ref={ref} className={styles.stack}>
      {projects.map((project, i) => (
        <Sheet
          key={project.slug}
          project={project}
          index={i}
          total={total}
          readLabel={readLabel}
          parts={(next) => {
            parts.current[i] = { ...parts.current[i], ...next };
          }}
        />
      ))}
    </ol>
  );
}

interface SheetProps {
  project: StackedProject;
  index: number;
  total: number;
  readLabel: string;
  parts: (next: Partial<Parts>) => void;
}

function Sheet({ project, index, total, readLabel, parts }: SheetProps) {
  const last = index === total - 1;
  return (
    <li className={styles.item} style={{ '--step': index } as CSSProperties}>
      <article ref={(sheet) => parts({ sheet })} className={styles.sheet} data-hour={last && total > 2 ? 'dawn' : 'night'} data-flip={index % 2 === 1}>
        <div className={styles.copy}>
          <h3 className={styles.name}>
            <Link href={project.href} className={styles.link}>
              {project.name}
            </Link>
          </h3>
          {project.subtitle ? <p className={styles.subtitle}>{project.subtitle}</p> : null}
          <p className={styles.summary}>{project.summary}</p>
          <span className={styles.read} aria-hidden="true">
            {readLabel}
            <Icon name="arrowRight" size={20} />
          </span>
        </div>
        <div ref={(screen) => parts({ screen })} className={styles.screen}>
          <ViewTransition name={`project-${project.slug}`} share="project" default="none">
            <Image
              src={project.image.url}
              alt={project.image.alt}
              width={1440}
              height={1000}
              sizes="(max-width: 60rem) 92vw, 62vw"
              unoptimized={!canOptimize(project.image.url)}
              {...blurProps(project.image.blur)}
            />
          </ViewTransition>
        </div>
        <span ref={(shade) => parts({ shade })} className={styles.shade} aria-hidden="true" />
      </article>
    </li>
  );
}
