'use client';

import type { ComponentProps } from 'react';
import { ButtonLink } from '@/components/ui/Button';
import { track } from '@/lib/track';

type Props = ComponentProps<typeof ButtonLink> & {
  event: Parameters<typeof track>[0];
  eventProps?: Record<string, string>;
};

/** A button-styled link that records a named analytics event when used. */
export function TrackedLink({ event, eventProps, onClick, ...rest }: Props) {
  return (
    <ButtonLink
      {...rest}
      onClick={(e) => {
        track(event, eventProps);
        onClick?.(e);
      }}
    />
  );
}
