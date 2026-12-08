'use client';

import { motion, useMotionValueEvent, useScroll, useTransform } from 'motion/react';
import { RevealText } from '@/components/motion/RevealText';
import { useMotionAllowed } from '@/components/motion/useMotionAllowed';
import { useEffect, useRef, useState } from 'react';
import { getCopy } from '@/lib/copy';
import type { Lang } from '@/lib/types';
import styles from './Method.module.css';

interface Props {
  lang: Lang;
  /** What each step looked like on a real project, from its case study. */
  examples?: { project: string; lines: string[] };
}

export function Method({ lang, examples }: Props) {
  const copy = getCopy(lang).method;
  const steps = copy.steps;
  const sectionRef = useRef<HTMLElement>(null);
  const stepsRef = useRef<HTMLOListElement>(null);
  const allowed = useMotionAllowed();
  const [pinned, setPinned] = useState(false);
  const [distance, setDistance] = useState(0);
  const [current, setCurrent] = useState(0);

  // Pin only on wide screens with motion allowed; elsewhere the steps stack.
  useEffect(() => {
    const query = window.matchMedia('(min-width: 900px)');
    const update = () => setPinned(query.matches && allowed);
    update();
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, [allowed]);

  useEffect(() => {
    const list = stepsRef.current;
    if (!pinned || !list) return undefined;
    const measure = () => setDistance(Math.max(0, list.scrollWidth - window.innerWidth + 32));
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(list);
    window.addEventListener('resize', measure);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [pinned]);

  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ['start start', 'end end'] });
  const x = useTransform(scrollYProgress, [0.05, 0.95], [0, -distance]);
  const fill = useTransform(scrollYProgress, [0.05, 0.95], [1 / steps.length, 1]);

  useMotionValueEvent(scrollYProgress, 'change', (value) => {
    if (!pinned) return;
    const index = Math.min(steps.length - 1, Math.max(0, Math.floor(((value - 0.05) / 0.9) * steps.length)));
    setCurrent(index);
  });

  return (
    <section ref={sectionRef} className={styles.method} data-pinned={pinned} aria-labelledby="method-title">
      <div className={styles.sticky}>
        <div className={`container ${styles.head}`}>
          <h2 id="method-title" className={styles.title}>
            {copy.title}
          </h2>
          <RevealText text={copy.intro} className={styles.intro} />
        </div>

        {pinned ? (
          <div className={`container ${styles.rail}`} aria-hidden="true">
            <span className={styles.railCount}>{copy.step(current + 1, steps.length)}</span>
            <span className={styles.railLine}>
              <motion.span className={styles.railFill} style={{ scaleX: fill }} />
            </span>
          </div>
        ) : null}

        <div className={styles.viewport}>
          <motion.ol ref={stepsRef} className={`${pinned ? '' : 'container '}${styles.steps}`} style={pinned ? { x } : undefined}>
            {steps.map((step, i) => {
              const example = examples?.lines[i];
              return (
                <li key={step.title} className={styles.step} data-current={!pinned || i === current}>
                  <span className={styles.number} aria-hidden="true">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <div>
                    <h3 className={styles.stepTitle}>
                      <span className="visually-hidden">{copy.step(i + 1, steps.length)} : </span>
                      {step.title}
                    </h3>
                    <p className={styles.stepText}>{step.text}</p>
                    {example && examples ? (
                      <p className={styles.slip}>
                        <span className={styles.slipLabel}>{copy.example(examples.project)}</span>
                        <span>{example}</span>
                      </p>
                    ) : null}
                  </div>
                </li>
              );
            })}
          </motion.ol>
        </div>
      </div>
    </section>
  );
}
