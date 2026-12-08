'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Receipt, ReceiptRow, ReceiptRule, Stamp } from '@/components/receipt/Receipt';
import { ButtonLink } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { getCopy } from '@/lib/copy';
import { localePath } from '@/lib/i18n';
import type { Lang } from '@/lib/types';
import styles from './NotFound.module.css';

export function NotFoundView({ suggestions = [] }: { suggestions?: { slug: string; name: string }[] }) {
  const pathname = usePathname() || '/';
  const lang: Lang = /^\/en(\/|$)/.test(pathname) ? 'en' : 'fr';
  const copy = getCopy(lang);

  return (
    <div className={`container ${styles.wrap}`}>
      <div>
        <h1 className={styles.title}>{copy.notFound.title}</h1>
        <p className={styles.text}>{copy.notFound.text}</p>
        <ButtonLink href={localePath(lang, '/')} variant="primary" className={styles.action}>
          <Icon name="arrowLeft" />
          {copy.notFound.home}
        </ButtonLink>
        {suggestions.length > 0 ? (
          <nav aria-labelledby="suggestions-title" className={styles.suggestions}>
            <h2 id="suggestions-title" className={styles.suggestionsTitle}>
              {copy.notFound.suggestions}
            </h2>
            <ul>
              {suggestions.map((item) => (
                <li key={item.slug}>
                  <Link href={localePath(lang, `/projets/${item.slug}`)}>
                    {item.name}
                    <Icon name="arrowRight" size={16} />
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ) : null}
      </div>
      <Receipt className={styles.receipt}>
        <ReceiptRow label="HTTP">404</ReceiptRow>
        <ReceiptRow label="URL">{pathname}</ReceiptRow>
        <ReceiptRule />
        <Stamp angle={-8}>{lang === 'fr' ? 'Introuvable' : 'Not found'}</Stamp>
      </Receipt>
    </div>
  );
}
