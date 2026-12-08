'use client';

import { useEffect, useState } from 'react';
import { Icon } from '@/components/ui/Icon';
import { track } from '@/lib/track';
import styles from './CopyButton.module.css';

interface Props {
  value: string;
  label: string;
  doneLabel: string;
  accessibleLabel: string;
}

/** Copies a value to the clipboard and says so, in words and to screen readers. */
export function CopyButton({ value, label, doneLabel, accessibleLabel }: Props) {
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!done) return undefined;
    const id = window.setTimeout(() => setDone(false), 2200);
    return () => window.clearTimeout(id);
  }, [done]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setDone(true);
      track('email_copied');
    } catch {
      window.location.href = `mailto:${value}`;
    }
  };

  return (
    <button type="button" className={styles.copy} onClick={copy} data-done={done} aria-label={accessibleLabel}>
      <Icon name={done ? 'check' : 'copy'} size={16} />
      <span aria-live="polite">{done ? doneLabel : label}</span>
    </button>
  );
}
