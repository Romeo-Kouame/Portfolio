'use client';

import { usePathname } from 'next/navigation';
import { localePath, publicPath } from '@/lib/i18n';
import type { Lang } from '@/lib/types';

/** "Skip to content": on the home page it lands past the portrait card, on the opening itself. */
export function SkipLink({ lang, label }: { lang: Lang; label: string }) {
  const onHome = publicPath(usePathname() || '/') === localePath(lang, '/');
  return (
    <a className="skip-link" href={onHome ? '#accueil' : '#main'}>
      {label}
    </a>
  );
}
