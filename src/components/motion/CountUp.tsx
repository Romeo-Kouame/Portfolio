'use client';

import { useEffect, useRef, useState } from 'react';
import { useMotionAllowed } from './useMotionAllowed';

interface Parsed {
  target: number;
  rest: string;
  separator: string;
}

// "138", "6 300" or "3 jours": the leading whole number counts up, the rest stays.
// Decimals ("1,5") are left alone.
export function parseCount(value: string): Parsed | null {
  const match = /^(\d{1,3}(?:[   ]\d{3})+|\d+)(?![.,]\d)(.*)$/s.exec(value);
  if (!match) return null;
  const separator = match[1].replace(/\d/g, '').charAt(0);
  return { target: Number(match[1].replace(/\D/g, '')), rest: match[2], separator };
}

export function formatCount(n: number, { rest, separator }: Parsed): string {
  const digits = separator ? String(n).replace(/\B(?=(\d{3})+(?!\d))/g, separator) : String(n);
  return `${digits}${rest}`;
}

/** A figure that counts up from zero the first time it comes into view. */
export function CountUp({ value, delay = 0, duration = 1300 }: { value: string; delay?: number; duration?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const allowed = useMotionAllowed();
  const [shown, setShown] = useState(value);

  useEffect(() => {
    const el = ref.current;
    const parsed = parseCount(value);
    if (!allowed || !el || !parsed || parsed.target < 2) return undefined;
    let frame = 0;
    let timer = 0;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        setShown(formatCount(0, parsed));
        timer = window.setTimeout(() => {
          const start = performance.now();
          const tick = (now: number) => {
            const t = Math.min(1, (now - start) / duration);
            const eased = 1 - Math.pow(1 - t, 3);
            setShown(t < 1 ? formatCount(Math.round(parsed.target * eased), parsed) : value);
            if (t < 1) frame = requestAnimationFrame(tick);
          };
          frame = requestAnimationFrame(tick);
        }, delay);
      },
      { threshold: 0.6 },
    );
    observer.observe(el);
    return () => {
      observer.disconnect();
      window.clearTimeout(timer);
      cancelAnimationFrame(frame);
    };
  }, [allowed, value, delay, duration]);

  return (
    <>
      <span ref={ref} aria-hidden="true">
        {shown}
      </span>
      <span className="visually-hidden">{value}</span>
    </>
  );
}
