'use client';

import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { track } from '@/lib/track';

interface Props {
  title: string;
  label: string;
  doneLabel: string;
  slug: string;
}

/** The phone's own share sheet, or the address copied where there is none. */
export function ShareButton({ title, label, doneLabel, slug }: Props) {
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!done) return undefined;
    const id = window.setTimeout(() => setDone(false), 2200);
    return () => window.clearTimeout(id);
  }, [done]);

  const share = async () => {
    const url = window.location.href.split(/[?#]/)[0];
    try {
      if (typeof navigator.share === 'function') await navigator.share({ title, url });
      else {
        await navigator.clipboard.writeText(url);
        setDone(true);
      }
      track('project_shared', { project: slug });
    } catch {
      // Sheet closed without sharing.
    }
  };

  return (
    <Button variant="outline" onClick={share}>
      <Icon name={done ? 'check' : 'share'} size={18} />
      <span aria-live="polite">{done ? doneLabel : label}</span>
    </Button>
  );
}
