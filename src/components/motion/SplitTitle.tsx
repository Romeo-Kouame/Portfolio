import type { CSSProperties } from 'react';
import styles from './motion.module.css';

/** A title whose letters rise into place one after another. */
export function SplitTitle({ text, delay = 0 }: { text: string; delay?: number }) {
  let index = 0;
  const words = text.split(/\s+/).filter(Boolean);
  return (
    <>
      <span className="visually-hidden">{text}</span>
      <span aria-hidden="true">
        {words.map((word, w) => (
          <span key={`${word}-${w}`}>
            <span className={styles.word}>
              {Array.from(word).map((char, c) => (
                <span key={c} className={styles.char} style={{ '--i': index++, '--d': `${delay}ms` } as CSSProperties}>
                  {char}
                </span>
              ))}
            </span>
            {w < words.length - 1 ? ' ' : null}
          </span>
        ))}
      </span>
    </>
  );
}
