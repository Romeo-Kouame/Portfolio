import type { CSSProperties, ElementType, HTMLAttributes, ReactNode } from 'react';
import styles from './Receipt.module.css';

interface ReceiptProps extends HTMLAttributes<HTMLElement> {
  as?: ElementType;
  children: ReactNode;
  paperClassName?: string;
}

/** A thermal-paper receipt. The outer element carries the shadow, the inner one the serrated paper. */
export function Receipt({ as: Tag = 'div', className, paperClassName, children, ...rest }: ReceiptProps) {
  return (
    <Tag className={[styles.wrap, className].filter(Boolean).join(' ')} {...rest}>
      <div className={[styles.paper, paperClassName].filter(Boolean).join(' ')} data-surface="paper">
        {children}
      </div>
    </Tag>
  );
}

export function ReceiptRule({ className }: { className?: string }) {
  return <hr className={[styles.rule, className].filter(Boolean).join(' ')} />;
}

interface RowProps {
  label: ReactNode;
  children: ReactNode;
  className?: string;
}

/** "Label ........ value" line, as printed on a till receipt. */
export function ReceiptRow({ label, children, className }: RowProps) {
  return (
    <div className={[styles.row, className].filter(Boolean).join(' ')}>
      <span className={styles.rowLabel}>{label}</span>
      <span className={styles.leader} aria-hidden="true" />
      <span className={styles.rowValue}>{children}</span>
    </div>
  );
}

interface StampProps {
  children: ReactNode;
  angle?: number;
  muted?: boolean;
  className?: string;
  style?: CSSProperties;
}

export function Stamp({ children, angle = -7, muted = false, className, style }: StampProps) {
  return (
    <span
      className={[styles.stamp, muted ? styles.stampMuted : '', className].filter(Boolean).join(' ')}
      style={{ '--stamp-angle': `${angle}deg`, ...style } as CSSProperties}
    >
      {children}
    </span>
  );
}

/** Bars derived from the receipt reference, so each receipt carries its own. */
export function Barcode({ value, className }: { value: string; className?: string }) {
  const bars: { x: number; w: number }[] = [];
  let x = 0;
  for (const char of `*${value}*`) {
    const code = char.charCodeAt(0);
    for (let bit = 0; bit < 5; bit += 1) {
      const w = ((code >> bit) & 1) + 1 + (bit === 2 ? 1 : 0);
      if (bit % 2 === 0) bars.push({ x, w });
      x += w + 1;
    }
    x += 2;
  }
  return (
    <svg className={[styles.barcode, className].filter(Boolean).join(' ')} viewBox={`0 0 ${x} 40`} preserveAspectRatio="none" aria-hidden="true">
      {bars.map((bar) => (
        <rect key={bar.x} x={bar.x} y="0" width={bar.w} height="40" fill="currentColor" />
      ))}
    </svg>
  );
}
