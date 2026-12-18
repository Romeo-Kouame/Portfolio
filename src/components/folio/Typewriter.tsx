'use client';

import { useEffect, useRef } from 'react';
import styles from './Typewriter.module.css';

interface Props {
  hello: string;
  words: string[];
  className?: string;
}

/** Each word is typed this many times, then the first one stays and the caret goes. */
const ROUNDS = 2;

function still(): boolean {
  return document.documentElement.dataset.motion === 'off' || matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * "Salut, je suis Roméo", then the other words, typed and erased in turn.
 * Readers of the page get the first sentence once; the typing is for the eye.
 * The letters are written straight into the page, without a React render each,
 * and the longest sentence, laid out unseen, keeps the height from jumping.
 */
export function Typewriter({ hello, words, className }: Props) {
  const typed = useRef<HTMLSpanElement>(null);
  const line = useRef<HTMLSpanElement>(null);
  const longest = words.reduce((a, b) => (b.length > a.length ? b : a), '');

  useEffect(() => {
    const out = typed.current;
    if (!out || words.length < 2) return undefined;
    let word = 0;
    let shown = words[0].length;
    let erasing = true;
    let typedWords = 0;
    let timer = 0;
    const stop = () => {
      out.textContent = words[0];
      line.current?.setAttribute('data-done', '');
    };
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
          out.textContent = words[word];
          typedWords += 1;
          if (word === 0 && typedWords >= words.length * ROUNDS) {
            stop();
            return;
          }
          erasing = true;
          timer = window.setTimeout(tick, 2400);
          return;
        }
      }
      out.textContent = words[word].slice(0, Math.max(shown, 0));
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
      <span className={styles.stack} aria-hidden="true">
        <span className={styles.ghost}>
          {hello} {longest}
        </span>
        <span ref={line} className={styles.line}>
          {hello} <span ref={typed}>{words[0]}</span>
          <span className={styles.caret} />
        </span>
      </span>
    </p>
  );
}
