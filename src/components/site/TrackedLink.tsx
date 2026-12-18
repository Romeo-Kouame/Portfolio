import type { ComponentProps } from 'react';
import { ButtonLink } from '@/components/ui/Button';
import type { EventName } from '@/lib/track';

type Props = ComponentProps<typeof ButtonLink> & {
  event: EventName;
  eventProps?: Record<string, string>;
};

/**
 * A button-styled link that records a named analytics event when used. It is
 * drawn on the server: one listener for the whole page (VisitPing) reads the
 * event from the link, instead of one client component per link.
 */
export function TrackedLink({ event, eventProps, ...rest }: Props) {
  return <ButtonLink {...rest} data-track={event} data-track-props={eventProps ? JSON.stringify(eventProps) : undefined} />;
}
