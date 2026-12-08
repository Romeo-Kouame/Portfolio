'use client';

import { useRef, type PointerEvent, type ReactNode } from 'react';
import { useMotionAllowed } from './useMotionAllowed';
import styles from './motion.module.css';

/** Pulls its child gently toward the pointer, then lets it spring back. */
export function Magnetic({ children, strength = 0.28 }: { children: ReactNode; strength?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const allowed = useMotionAllowed();

  const move = (event: PointerEvent<HTMLSpanElement>) => {
    const el = ref.current;
    if (!allowed || !el || event.pointerType !== 'mouse') return;
    const box = el.getBoundingClientRect();
    const x = (event.clientX - (box.left + box.width / 2)) * strength;
    const y = (event.clientY - (box.top + box.height / 2)) * strength;
    el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
  };

  const leave = () => {
    if (ref.current) ref.current.style.transform = '';
  };

  return (
    <span ref={ref} className={styles.magnetic} onPointerMove={move} onPointerLeave={leave}>
      {children}
    </span>
  );
}
