'use client';

import { motion, useMotionValueEvent, useScroll, useTransform, type MotionValue } from 'motion/react';
import { useCallback, useRef, useState, useSyncExternalStore, type ReactNode } from 'react';
import { useMotionAllowed } from '@/components/motion/useMotionAllowed';
import skyStyles from '@/components/sky/Sky.module.css';
import { SkyCanvas } from '@/components/sky/SkyCanvas';
import { Icon } from '@/components/ui/Icon';
import { Skyline } from '@/components/sky/Skyline';
import { discAt, eveningAt, isDark, morphAt, STEP_RANGES, stepAt, stepCentre } from '@/lib/flight/timeline';
import styles from './Stage.module.css';

interface Step {
  title: string;
  text: string;
  /** "Step 1 of 4", read out but not shown. */
  position: string;
  example?: string;
}

interface Props {
  title: ReactNode;
  /** Name, role and the two actions, standing on the city. */
  identity: ReactNode;
  methodTitle: string;
  /** "Scroll", and "Skip to the projects". */
  scrollLabel: string;
  skipLabel: string;
  /** Id of what follows the scene. */
  skipTo: string;
  exampleLabel?: string;
  steps: Step[];
}

// Same condition as the pinned rules in Stage.module.css.
const TALL = '(min-height: 33rem)';

function subscribeTall(onChange: () => void): () => void {
  const query = window.matchMedia(TALL);
  query.addEventListener('change', onChange);
  return () => query.removeEventListener('change', onChange);
}

/**
 * The opening scene. Scrolling turns the evening into night while the flight
 * goes from disorder to a plan, to a city, to a steady orbit, one shape per
 * step of the method. Without motion it is a still opening and a plain list.
 */
export function Stage({ title, identity, methodTitle, scrollLabel, skipLabel, skipTo, exampleLabel, steps }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const allowed = useMotionAllowed();
  const tall = useSyncExternalStore(
    subscribeTall,
    () => window.matchMedia(TALL).matches,
    () => false,
  );
  const live = allowed && tall;
  const [step, setStep] = useState(-1);
  const [dark, setDark] = useState(false);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });

  useMotionValueEvent(scrollYProgress, 'change', (p) => {
    setStep(stepAt(p));
    setDark(isDark(p));
  });

  const titleY = useTransform(scrollYProgress, [0, 0.1], [0, -160]);
  const titleOpacity = useTransform(scrollYProgress, [0.015, 0.075], [1, 0]);
  const identityOpacity = useTransform(scrollYProgress, [0, 0.05], [1, 0]);
  const cityY = useTransform(scrollYProgress, [0, 0.14], ['0%', '6%']);
  const railOpacity = useTransform(scrollYProgress, [0.08, 0.13], [0, 1]);
  const fill = useTransform(scrollYProgress, [0.12, 0.97], [0, 1]);

  const sky = useCallback(
    (skies: typeof import('@/lib/flight/skies')) => {
      const p = live ? scrollYProgress.get() : 0;
      return { ...skies.eveningSky(eveningAt(p)), morph: morphAt(p), sun3: (aspect: number) => discAt(p, aspect) };
    },
    [live, scrollYProgress],
  );

  const goTo = (i: number) => {
    const el = ref.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: top + stepCentre(i) * (el.offsetHeight - window.innerHeight) });
  };

  // Tabbing back to a button of the opening brings the opening back.
  const onIdentityFocus = () => {
    if (live && scrollYProgress.get() > 0.04) window.scrollTo({ top: 0 });
  };

  const night = live && step >= 0;

  return (
    <div ref={ref} className={styles.stage}>
      <div className={styles.sticky} data-hour={live && dark ? 'night' : 'dusk'} data-sky={live ? 'pinned' : ''}>
        <div className={`${skyStyles.sky} ${styles.sky}`} aria-hidden="true">
          <span className={`${skyStyles.sun} ${styles.sun}`} />
          <SkyCanvas count={5200} state={sky} />
        </div>

        <motion.div className={styles.city} style={live ? { y: cityY } : undefined} data-lit={night} aria-hidden="true">
          <Skyline className={styles.skyline} />
          <div className={styles.mass} />
        </motion.div>

        <section className={styles.hero} aria-labelledby="hero-title" data-away={night}>
          <motion.div className="container" style={live ? { y: titleY, opacity: titleOpacity } : undefined}>
            {title}
          </motion.div>
          <motion.div className={styles.identity} data-hour="night" style={live ? { opacity: identityOpacity } : undefined} onFocus={onIdentityFocus}>
            <div className={`container ${styles.identityInner}`}>{identity}</div>
          </motion.div>
          <button type="button" className={styles.hint} onClick={() => goTo(0)}>
            <span className="visually-hidden">{scrollLabel}</span>
            <Icon name="arrowUp" size={20} />
          </button>
        </section>

        <section className={styles.method} aria-labelledby="method-title" data-hour="night">
          <motion.div className={`container ${styles.rail}`} style={live ? { opacity: railOpacity } : undefined}>
            <h2 id="method-title" className={styles.methodTitle}>
              {methodTitle}
            </h2>
            <div className={styles.marks} data-away={!night}>
              <span className={styles.line} aria-hidden="true">
                <motion.span className={styles.fill} style={{ scaleX: fill }} />
              </span>
              {steps.map((item, i) => (
                <button key={item.title} type="button" className={styles.mark} aria-current={i === step ? 'step' : undefined} onClick={() => goTo(i)}>
                  {item.title}
                </button>
              ))}
              <a href={`#${skipTo}`} className={styles.skip}>
                {skipLabel}
              </a>
            </div>
          </motion.div>
          <ol className={`container ${styles.steps}`}>
            {steps.map((item, i) => (
              <StepView key={item.title} item={item} index={i} exampleLabel={exampleLabel} progress={scrollYProgress} live={live} />
            ))}
          </ol>
        </section>
      </div>
    </div>
  );
}

interface StepViewProps {
  item: Step;
  index: number;
  exampleLabel?: string;
  progress: MotionValue<number>;
  live: boolean;
}

function StepView({ item, index, exampleLabel, progress, live }: StepViewProps) {
  const [from, to] = STEP_RANGES[index];
  // The last step stays until the scene scrolls away. Stops must stay within 0–1.
  const stays = to >= 1;
  const opacity = useTransform(progress, stays ? [from - 0.02, from + 0.02] : [from - 0.02, from + 0.02, to - 0.02, to + 0.02], stays ? [0, 1] : [0, 1, 1, 0]);
  const y = useTransform(progress, stays ? [from - 0.03, from + 0.03] : [from - 0.03, from + 0.03, to - 0.03, to + 0.03], stays ? [90, 0] : [90, 0, 0, -90]);
  return (
    <motion.li className={styles.step} style={live ? { opacity, y } : undefined}>
      <h3 className={styles.stepTitle}>
        <span className="visually-hidden">{item.position} : </span>
        {item.title}
      </h3>
      <p className={styles.stepText}>{item.text}</p>
      {item.example ? (
        <p className={styles.example}>
          <strong>{exampleLabel}</strong> {item.example}
        </p>
      ) : null}
    </motion.li>
  );
}
