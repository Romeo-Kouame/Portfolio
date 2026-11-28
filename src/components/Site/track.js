import { track as send } from '@vercel/analytics';

// Named events, so the design can be judged on what visitors do:
// cv_download, contact_sent, email_copied, case_study_cta.
// Vercel Web Analytics is cookieless; without it enabled, nothing is sent.
export function track(name, props) {
    try {
        send(name, props);
    } catch (err) {
        // analytics must never break the page
    }
}
