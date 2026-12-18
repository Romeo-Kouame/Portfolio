'use client';

import { useSyncExternalStore } from 'react';
import { LOCALE_TAG } from '@/lib/i18n';
import type { Lang } from '@/lib/types';

const subscribe = (onChange: () => void) => {
  const id = window.setInterval(onChange, 10_000);
  return () => window.clearInterval(id);
};
const minute = () => Math.floor(Date.now() / 60_000);
const none = () => 0;

/** The date and time in Abidjan, where Roméo works. Drawn in the browser only. */
export function Clock({ label, lang, className }: { label: string; lang: Lang; className?: string }) {
  const now = useSyncExternalStore(subscribe, minute, none);
  if (!now) return <p className={className} aria-hidden="true" />;
  const date = new Date(now * 60_000);
  const zone = { timeZone: 'Africa/Abidjan' } as const;
  const day = new Intl.DateTimeFormat(LOCALE_TAG[lang], { ...zone, weekday: 'short', day: 'numeric', month: 'short' }).format(date);
  const time = new Intl.DateTimeFormat(LOCALE_TAG[lang], { ...zone, hour: '2-digit', minute: '2-digit' }).format(date);
  return (
    <p className={className}>
      <span className="visually-hidden">{label} : </span>
      <span>{day}</span>
      <time dateTime={date.toISOString()}>{time}</time>
    </p>
  );
}
