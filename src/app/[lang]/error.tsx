'use client';

import { usePathname } from 'next/navigation';
import { useEffect } from 'react';
import { Receipt, ReceiptRow, ReceiptRule, Stamp } from '@/components/receipt/Receipt';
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
    <div className={`container ${styles.wrap}`}>
      <div>
        <h1 className={styles.title}>{copy.title}</h1>
        <p className={styles.text}>{copy.text}</p>
        <div className={styles.action}>
          <Button variant="primary" onClick={reset}>
            {copy.retry}
          </Button>{' '}
          <ButtonLink href={localePath(lang, '/')} variant="outline">
            {copy.home}
          </ButtonLink>
        </div>
      </div>
      <Receipt className={styles.receipt}>
        <ReceiptRow label="HTTP">500</ReceiptRow>
        {error.digest ? <ReceiptRow label="Ref.">{error.digest}</ReceiptRow> : null}
        <ReceiptRule />
        <Stamp angle={-8}>Incident</Stamp>
      </Receipt>
    </div>
  );
}
