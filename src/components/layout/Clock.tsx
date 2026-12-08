'use client';

import { useEffect, useState } from 'react';
import { TIME_ZONE } from '@/lib/site';

const formatter = new Intl.DateTimeFormat('fr-FR', { timeZone: TIME_ZONE, hour: '2-digit', minute: '2-digit' });

/** Live time in Abidjan. Rendered after mount, so server and client agree. */
export function Clock({ label, className }: { label: string; className?: string }) {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    const tick = () => setNow(new Date());
    tick();
    const id = window.setInterval(tick, 15_000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <span className={className}>
      <span className="visually-hidden">{label} : </span>
      <span aria-hidden="true">ABJ </span>
      <time className="mono" dateTime={now ? now.toISOString() : undefined}>
        {now ? formatter.format(now) : '--:--'}
      </time>
    </span>
  );
}
