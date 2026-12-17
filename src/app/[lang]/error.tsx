'use client';

import { usePathname } from 'next/navigation';
import { useEffect } from 'react';
import { Model } from '@/components/brick/Model';
import { HEAD_SCENES } from '@/components/brick/scenes';
import styles from '@/components/page/NotFound.module.css';
import { Button, ButtonLink } from '@/components/ui/Button';
import { getCopy } from '@/lib/copy';
import { localePath } from '@/lib/i18n';
import type { Lang } from '@/lib/types';

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const pathname = usePathname() || '/';
  const lang: Lang = /^\/en(\/|$)/.test(pathname) ? 'en' : 'fr';
  const copy = getCopy(lang).error;

  useEffect(() => {
    void fetch('/api/log', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: error.message, digest: error.digest, url: pathname }),
      keepalive: true,
    }).catch(() => undefined);
  }, [error, pathname]);

  return (
    <div className={styles.page} data-field="sky" data-studs="">
      <div className={`container ${styles.grid}`}>
        <div>
          <h1 className={styles.title}>{copy.title}</h1>
          <p className={styles.text}>{copy.text}</p>
          <div className={styles.actions}>
            <Button variant="primary" onClick={reset}>
              {copy.retry}
            </Button>
            <ButtonLink href={localePath(lang, '/')} variant="outline">
              {copy.home}
            </ButtonLink>
          </div>
          {error.digest ? <p className={styles.ref}>{error.digest}</p> : null}
        </div>
        <Model bricks={HEAD_SCENES.missing} unit={40} lift={0} className={styles.figure} />
      </div>
    </div>
  );
}
