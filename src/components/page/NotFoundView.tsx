'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Model } from '@/components/brick/Model';
import { HEAD_SCENES } from '@/components/brick/scenes';
import { ButtonLink } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { langOfPath, NOT_FOUND } from '@/lib/fallbackCopy';
import { localePath } from '@/lib/i18n';
import type { Lang } from '@/lib/types';
import styles from './NotFound.module.css';

export function NotFoundView({ suggestions = [] }: { suggestions?: { slug: string; name: string }[] }) {
  const pathname = usePathname() || '/';
  const lang: Lang = langOfPath(pathname);
  const copy = { notFound: NOT_FOUND[lang] };

  return (
    <div className={styles.page} data-field="sky" data-studs="">
      <div className={`container ${styles.grid}`}>
        <div>
          <h1 className={styles.title}>{copy.notFound.title}</h1>
          <p className={styles.text}>{copy.notFound.text}</p>
          <div className={styles.actions}>
            <ButtonLink href={localePath(lang, '/')} variant="primary">
              <Icon name="arrowLeft" />
              {copy.notFound.home}
            </ButtonLink>
          </div>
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
        <Model bricks={HEAD_SCENES.missing} unit={40} lift={0} className={styles.figure} />
      </div>
    </div>
  );
}
