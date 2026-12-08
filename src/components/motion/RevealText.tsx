import type { CSSProperties, ElementType } from 'react';
import styles from './motion.module.css';

interface Props {
  text: string;
  as?: ElementType;
  className?: string;
}

/** A paragraph whose words light up one by one as it scrolls through the screen. */
export function RevealText({ text, as: Tag = 'p', className }: Props) {
  const words = text.split(/\s+/).filter(Boolean);
  return (
    <Tag className={[styles.reveal, className].filter(Boolean).join(' ')} style={{ '--n': words.length } as CSSProperties}>
      {words.map((word, i) => (
        <span key={`${word}-${i}`}>
          <span className={styles.revealWord} style={{ '--i': i } as CSSProperties}>
            {word}
          </span>{' '}
        </span>
      ))}
    </Tag>
  );
}
