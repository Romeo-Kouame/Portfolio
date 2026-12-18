'use client';

import { useSyncExternalStore } from 'react';
import { LOCALE_TAG } from '@/lib/i18n';
import type { Lang } from '@/lib/types';

// Wakes on each new minute, not every few seconds: the time shown is never late.
const subscribe = (onChange: () => void) => {
  let id = 0;
  const next = () => {
    onChange();
    id = window.setTimeout(next, 60_000 - (Date.now() % 60_000) + 30);
  };
  id = window.setTimeout(next, 60_000 - (Date.now() % 60_000) + 30);
  return () => window.clearTimeout(id);
};
const minute = () => Math.floor(Date.now() / 60_000);
const none = () => 0;

/** Abidjan keeps GMT all year: office hours are Monday to Friday, 8 am to 6 pm, in UTC. */
export function officeHours(date: Date): boolean {
  const day = date.getUTCDay();
  const hour = date.getUTCHours();
  return day >= 1 && day <= 5 && hour >= 8 && hour < 18;
}

interface Props {
  label: string;
  lang: Lang;
  className?: string;
  /** The day before the time (the bar of wide screens); phones keep the time alone. */
  withDate?: boolean;
  /** The rail's version: a dot for office hours and a sentence shown on hover. */
  office?: { tip: string; open: string; closed: string; tipClassName?: string };
  /** Said as one sentence, in plain sight: "It is 2:32 pm in Abidjan · office hours". */
  say?: { text: string; open: string; closed: string };
}

/** The date and time in Abidjan, where Roméo works. Drawn in the browser only. */
export function Clock({ label, lang, className, withDate = true, office, say }: Props) {
  const now = useSyncExternalStore(subscribe, minute, none);
  if (!now) return <p className={className} aria-hidden="true" />;
  const date = new Date(now * 60_000);
  const zone = { timeZone: 'Africa/Abidjan' } as const;
  const day = new Intl.DateTimeFormat(LOCALE_TAG[lang], { ...zone, weekday: 'short', day: 'numeric', month: 'short' }).format(date);
  const time = new Intl.DateTimeFormat(LOCALE_TAG[lang], { ...zone, hour: '2-digit', minute: '2-digit' }).format(date);
  const open = officeHours(date);
  if (say) {
    return (
      <p className={className} data-open={open ? '' : undefined}>
        {say.text.replace('{time}', time)} · {open ? say.open : say.closed}
      </p>
    );
  }
  return (
    <p className={className} data-open={office && open ? '' : undefined}>
      <span className="visually-hidden">{label} : </span>
      {withDate ? <span>{day}</span> : null}
      <time dateTime={date.toISOString()}>{time}</time>
      {office ? (
        <>
          <span className="visually-hidden">, {open ? office.open : office.closed}</span>
          <span className={office.tipClassName} aria-hidden="true">
            {office.tip.replace('{time}', time)} · {open ? office.open : office.closed}
          </span>
        </>
      ) : null}
    </p>
  );
}
