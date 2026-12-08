'use client';

import { useRef, type PointerEvent, type ReactNode } from 'react';
import { useMotionAllowed } from './useMotionAllowed';
import styles from './motion.module.css';

/** Tilts its content in 3D toward the pointer, like paper held in the hand. */
export function Tilt({ children, max = 7, className }: { children: ReactNode; max?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const allowed = useMotionAllowed();

  const move = (event: PointerEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!allowed || !el || event.pointerType !== 'mouse') return;
    const box = el.getBoundingClientRect();
    const px = (event.clientX - box.left) / box.width - 0.5;
    const py = (event.clientY - box.top) / box.height - 0.5;
    el.style.setProperty('--rx', `${(-py * max).toFixed(2)}deg`);
    el.style.setProperty('--ry', `${(px * max).toFixed(2)}deg`);
  };

  const leave = () => {
    ref.current?.style.removeProperty('--rx');
    ref.current?.style.removeProperty('--ry');
  };

  return (
    <div ref={ref} className={[styles.tilt, className].filter(Boolean).join(' ')} onPointerMove={move} onPointerLeave={leave}>
      {children}
    </div>
  );
}
