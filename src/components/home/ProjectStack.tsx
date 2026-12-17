'use client';

import { motion, useScroll, useTransform, type MotionValue } from 'motion/react';
import Image from 'next/image';
import Link from 'next/link';
import { useRef, ViewTransition, type CSSProperties } from 'react';
import { CountUp } from '@/components/motion/CountUp';
import { useMotionAllowed } from '@/components/motion/useMotionAllowed';
import { Icon } from '@/components/ui/Icon';
import type { Figure } from '@/lib/format';
import { blurProps, canOptimize } from '@/lib/image';
import styles from './ProjectStack.module.css';

export interface StackedProject {
  slug: string;
  href: string;
  name: string;
  subtitle: string;
  summary: string;
  image: { url: string; alt: string; blur?: string };
  figures: Figure[];
}

interface Props {
  projects: StackedProject[];
  readLabel: string;
}

/** Full-height sheets that slide over one another, each a little closer to dawn. */
export function ProjectStack({ projects, readLabel }: Props) {
  const ref = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  const allowed = useMotionAllowed();
  return (
    <ol ref={ref} className={styles.stack}>
      {projects.map((project, i) => (
        <Sheet key={project.slug} project={project} index={i} total={projects.length} progress={scrollYProgress} live={allowed} readLabel={readLabel} />
      ))}
    </ol>
  );
}

interface SheetProps {
  project: StackedProject;
  index: number;
  total: number;
  progress: MotionValue<number>;
  live: boolean;
  readLabel: string;
}

function Sheet({ project, index, total, progress, live, readLabel }: SheetProps) {
  const span = 1 / Math.max(1, total - 1);
  const at = index * span;
  const last = index === total - 1;
  // While the next sheet climbs, this one steps back into the dark.
  // Stops must stay within 0–1, so the first and last sheets get a still pair.
  const leave = last ? [0, 1] : [at, at + span];
  const scale = useTransform(progress, leave, [1, last ? 1 : 0.9]);
  const shade = useTransform(progress, leave, [0, last ? 0 : 0.6]);
  // The screen arrives tilted and settles flat when its sheet is in place.
  const settle = index === 0 ? [0, 1] : [at - span, at - span * 0.12];
  const rotateX = useTransform(progress, settle, [index === 0 ? 0 : 22, 0]);
  const lift = useTransform(progress, settle, [index === 0 ? 0 : 90, 0]);

  return (
    <li className={styles.item} style={{ '--step': index } as CSSProperties}>
      <motion.article
        className={styles.sheet}
        data-hour={last && total > 2 ? 'dawn' : 'night'}
        data-flip={index % 2 === 1}
        style={live ? { scale } : undefined}
      >
        <div className={styles.copy}>
          <h3 className={styles.name}>
            <Link href={project.href} className={styles.link}>
              {project.name}
            </Link>
          </h3>
          {project.subtitle ? <p className={styles.subtitle}>{project.subtitle}</p> : null}
          <p className={styles.summary}>{project.summary}</p>
          {project.figures.length > 0 ? (
            <dl className={styles.figures}>
              {project.figures.map((figure) => (
                <div key={figure.label}>
                  <dt>{figure.label}</dt>
                  <dd>
                    <CountUp value={figure.value} />
                  </dd>
                </div>
              ))}
            </dl>
          ) : null}
          <span className={styles.read} aria-hidden="true">
            {readLabel}
            <Icon name="arrowRight" size={20} />
          </span>
        </div>
        <motion.div className={styles.screen} style={live ? { rotateX, y: lift, transformPerspective: 1100 } : undefined}>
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
        </motion.div>
        <motion.span className={styles.shade} style={live ? { opacity: shade } : undefined} aria-hidden="true" />
      </motion.article>
    </li>
  );
}
