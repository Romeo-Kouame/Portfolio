import { track as send } from '@vercel/analytics';

type EventName = 'cv_download' | 'contact_sent' | 'email_copied' | 'case_study_cta';

// Named events, so the design can be judged on what visitors do.
// Vercel Web Analytics is cookieless; without it enabled, nothing is sent.
export function track(name: EventName, props?: Record<string, string | number | boolean>): void {
  try {
    send(name, props);
  } catch {
    // analytics must never break the page
  }
}
