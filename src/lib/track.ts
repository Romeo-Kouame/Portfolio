import { track as send } from '@vercel/analytics';

export type EventName =
  'cv_download' | 'contact_sent' | 'email_copied' | 'case_study_cta' | 'project_shared' | 'whatsapp' | 'talk_clicked' | 'vcard_saved' | 'scroll_depth';

// Named events, so the design can be judged on what visitors do.
// Vercel Web Analytics is cookieless; without it enabled, nothing is sent.
function countDownload(): void {
  // The admin's own counter, which works without any analytics plan.
  void fetch('/api/visit?kind=cv', { method: 'POST', keepalive: true }).catch(() => undefined);
}

export function track(name: EventName, props?: Record<string, string | number | boolean>): void {
  if (name === 'cv_download') countDownload();
  try {
    send(name, props);
  } catch {
    // analytics must never break the page
  }
}
