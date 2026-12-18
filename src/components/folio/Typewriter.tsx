'use client';

import { useEffect, useState } from 'react';
import styles from './Typewriter.module.css';

interface Props {
  hello: string;
  words: string[];
  className?: string;
}

function still(): boolean {
  return document.documentElement.dataset.motion === 'off' || matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * "Salut, je suis Roméo", then the other words, typed and erased in turn.
 * Readers of the page get the first sentence once; the typing is for the eye.
 */
export function Typewriter({ hello, words, className }: Props) {
  const [text, setText] = useState(words[0] || '');

  useEffect(() => {
    if (words.length < 2) return undefined;
    let word = 0;
    let shown = words[0].length;
    let erasing = true;
    let timer = 0;
    const tick = () => {
      if (still() || document.hidden) {
        timer = window.setTimeout(tick, 1200);
        return;
      }
      if (erasing) {
        shown -= 1;
        if (shown <= 0) {
          erasing = false;
          word = (word + 1) % words.length;
        }
      } else {
        shown += 1;
        if (shown >= words[word].length) {
          erasing = true;
          setText(words[word]);
          timer = window.setTimeout(tick, 2400);
          return;
        }
      }
      setText(words[word].slice(0, Math.max(shown, 0)));
      timer = window.setTimeout(tick, erasing ? 40 : 80);
    };
    timer = window.setTimeout(tick, 2800);
    return () => window.clearTimeout(timer);
  }, [words]);

  return (
    <p className={className}>
      <span className="visually-hidden">
        {hello} {words[0]}
      </span>
      <span aria-hidden="true">
        {hello} {text}
        <span className={styles.caret} />
      </span>
    </p>
  );
}
