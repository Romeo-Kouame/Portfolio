'use client';

import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from 'react';
import { useMotionAllowed } from '@/components/motion/useMotionAllowed';
import { between, useScrollProgress } from '@/components/motion/useScrollProgress';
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

/** Moves an element, or hands it back to the style sheet when `style` is null. */
function place(element: HTMLElement | null, style: { transform?: string; opacity?: number } | null) {
  if (!element) return;
  element.style.transform = style?.transform ?? '';
  element.style.opacity = style?.opacity === undefined ? '' : String(style.opacity);
}

/** Opacity and lift of a step while the scene passes through its range. */
function stepStyle(index: number, p: number) {
  const [from, to] = STEP_RANGES[index];
  // The last step stays until the scene scrolls away.
  const stays = to >= 1;
  const arrive = between(p, from - 0.02, from + 0.02, 0, 1);
  const opacity = stays ? arrive : Math.min(arrive, between(p, to - 0.02, to + 0.02, 1, 0));
  const y = stays || p < to - 0.03 ? between(p, from - 0.03, from + 0.03, 90, 0) : between(p, to - 0.03, to + 0.03, 0, -90);
  return { opacity, transform: `translateY(${y}px)` };
}

/**
 * The opening scene. Scrolling turns the evening into night while the flight
 * goes from disorder to a plan, to a city, to a steady orbit, one shape per
 * step of the method. Without motion it is a still opening and a plain list.
 */
export function Stage({ title, identity, methodTitle, scrollLabel, skipLabel, skipTo, exampleLabel, steps }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const cityRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLDivElement>(null);
  const identityRef = useRef<HTMLDivElement>(null);
  const railRef = useRef<HTMLDivElement>(null);
  const fillRef = useRef<HTMLSpanElement>(null);
  const stepRefs = useRef<(HTMLLIElement | null)[]>([]);
  const allowed = useMotionAllowed();
  const tall = useSyncExternalStore(
    subscribeTall,
    () => window.matchMedia(TALL).matches,
    () => false,
  );
  const live = allowed && tall;
  const liveRef = useRef(live);
  const [step, setStep] = useState(-1);
  const [dark, setDark] = useState(false);

  // Each frame of scroll moves a handful of elements directly: nothing re-renders.
  const move = useCallback((p: number) => {
    if (fillRef.current) fillRef.current.style.transform = `scaleX(${between(p, 0.12, 0.97, 0, 1)})`;
    const on = liveRef.current;
    place(titleRef.current, on ? { transform: `translateY(${between(p, 0, 0.1, 0, -160)}px)`, opacity: between(p, 0.015, 0.075, 1, 0) } : null);
    place(identityRef.current, on ? { opacity: between(p, 0, 0.05, 1, 0) } : null);
    place(cityRef.current, on ? { transform: `translateY(${between(p, 0, 0.14, 0, 6)}%)` } : null);
    place(railRef.current, on ? { opacity: between(p, 0.08, 0.13, 0, 1) } : null);
    stepRefs.current.forEach((element, i) => place(element, on ? stepStyle(i, p) : null));
  }, []);
  const progress = useScrollProgress(ref, (p) => {
    setStep(stepAt(p));
    setDark(isDark(p));
    move(p);
  });

  useEffect(() => {
    liveRef.current = live;
    move(progress.current);
  }, [live, move, progress]);

  const sky = (skies: typeof import('@/lib/flight/skies')) => {
    const p = live ? progress.current : 0;
    return { ...skies.eveningSky(eveningAt(p)), morph: morphAt(p), sun3: (aspect: number) => discAt(p, aspect) };
  };

  const goTo = (i: number) => {
    const el = ref.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: top + stepCentre(i) * (el.offsetHeight - window.innerHeight) });
  };

  // Tabbing back to a button of the opening brings the opening back.
  const onIdentityFocus = () => {
    if (live && progress.current > 0.04) window.scrollTo({ top: 0 });
  };

  const night = live && step >= 0;

  return (
    <div ref={ref} className={styles.stage}>
      <div className={styles.sticky} data-hour={live && dark ? 'night' : 'dusk'} data-sky={live ? 'pinned' : ''}>
        <div className={`${skyStyles.sky} ${styles.sky}`} aria-hidden="true">
          <span className={`${skyStyles.sun} ${styles.sun}`} />
          <SkyCanvas count={5200} state={sky} />
        </div>

        <div ref={cityRef} className={styles.city} data-lit={night} aria-hidden="true">
          <Skyline className={styles.skyline} />
          <div className={styles.mass} />
        </div>

        <section className={styles.hero} aria-labelledby="hero-title" data-away={night}>
          <div ref={titleRef} className="container">
            {title}
          </div>
          <div ref={identityRef} className={styles.identity} data-hour="night" onFocus={onIdentityFocus}>
            <div className={`container ${styles.identityInner}`}>{identity}</div>
          </div>
          <button type="button" className={styles.hint} onClick={() => goTo(0)}>
            <span className="visually-hidden">{scrollLabel}</span>
            <Icon name="arrowUp" size={20} />
          </button>
        </section>

        <section className={styles.method} aria-labelledby="method-title" data-hour="night">
          <div ref={railRef} className={`container ${styles.rail}`}>
            <h2 id="method-title" className={styles.methodTitle}>
              {methodTitle}
            </h2>
            <div className={styles.marks} data-away={!night}>
              <span className={styles.line} aria-hidden="true">
                <span ref={fillRef} className={styles.fill} />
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
          </div>
          <ol className={`container ${styles.steps}`}>
            {steps.map((item, i) => (
              <li
                key={item.title}
                ref={(element) => {
                  stepRefs.current[i] = element;
                }}
                className={styles.step}
              >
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
              </li>
            ))}
          </ol>
        </section>
      </div>
    </div>
  );
}
