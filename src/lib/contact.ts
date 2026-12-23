import type { ContactInfo, Lang } from './types';

/** Why someone writes; the value travels, the words are translated. */
export const TOPICS = ['role', 'mission', 'question'] as const;
export type Topic = (typeof TOPICS)[number];

const NAMES: Record<Topic, Record<Lang, string>> = {
  role: { fr: 'Un poste', en: 'A role' },
  mission: { fr: 'Une mission', en: 'A project' },
  question: { fr: 'Une question', en: 'A question' },
};

export function isTopic(value: unknown): value is Topic {
  return typeof value === 'string' && (TOPICS as readonly string[]).includes(value);
}

export function topicName(topic: string, lang: Lang): string {
  return isTopic(topic) ? NAMES[topic][lang] : '';
}

/**
 * The WhatsApp address, checked against the phone number. Since 2021 an Ivorian
 * number keeps its leading 0 after 225; a link typed without it reaches nobody.
 */
export function whatsappUrl(contact: Pick<ContactInfo, 'whatsapp' | 'phone'>): string {
  const typed = (contact.whatsapp || '').trim();
  const phone = (contact.phone || '').replace(/\D/g, '');
  const number = /(?:wa\.me\/|phone=)\+?(\d+)/.exec(typed)?.[1];
  if (!number || !/^2250\d{9}$/.test(phone)) return typed;
  return number === `225${phone.slice(4)}` ? `https://wa.me/${phone}` : typed;
}

/** The same address with a first line already written. */
export function whatsappWith(url: string, text: string): string {
  return /^https:\/\/wa\.me\//.test(url) ? `${url.split('?')[0]}?text=${encodeURIComponent(text)}` : url;
}

/**
 * The first line of a WhatsApp message, naming the page it is sent from:
 * the home page says hello, an inner page says which one was read.
 */
export function whatsappFrom(url: string, text: { plain: string; about: string }, page?: string): string {
  return whatsappWith(url, page ? text.about.replace('{page}', page) : text.plain);
}

/** The title of the page open now, without the site's name after it. */
export function pageName(title: string, siteName: string): string {
  return title
    .split(/\s+[·|–-]\s+/)
    .filter((part) => part && !part.includes(siteName))
    .join(' · ');
}

/** The longest each field may be: the form stops there and the server refuses beyond it. */
export const CONTACT_LIMITS = { name: 120, email: 254, phone: 40, message: 5000 } as const;

/** What each reason for writing also asks. The answers travel at the head of the message. */
export const DETAILS = { role: ['company', 'offer'], mission: ['budget', 'delay'], question: [] } as const satisfies Record<Topic, readonly string[]>;
export const DETAIL_LIMITS = { company: 80, offer: 300, budget: 60, delay: 60 } as const;
/** Room for those answers, on top of the message the visitor may type. */
export const DETAILS_ROOM = 500;

// The mailboxes people here write from. Real providers one letter away from another
// (ymail.com, mail.com…) are listed so that nobody is « corrected » out of their address.
const MAIL_DOMAINS = ['gmail.com', 'yahoo.fr', 'yahoo.com', 'outlook.com', 'outlook.fr', 'hotmail.com', 'hotmail.fr', 'icloud.com', 'live.fr', 'live.com'];
const REAL_DOMAINS = new Set([...MAIL_DOMAINS, 'mail.com', 'ymail.com', 'email.com', 'gmx.com', 'gmx.fr', 'yahoo.ca', 'hotmail.ca', 'hotmail.it', 'live.ca']);

/** Whether one slip of the finger (a letter added, lost, changed, or two swapped) separates two words. */
function oneSlip(a: string, b: string): boolean {
  if (a === b || Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  while (i < a.length && a[i] === b[i]) i += 1;
  if (a.length !== b.length) return a.length > b.length ? a.slice(i + 1) === b.slice(i) : a.slice(i) === b.slice(i + 1);
  return a.slice(i + 1) === b.slice(i + 1) || (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2));
}

/** The address that was probably meant, when its domain looks mistyped; '' otherwise. */
export function suggestEmail(email: string): string {
  const [local, domain, ...rest] = email.trim().toLowerCase().split('@');
  if (!local || !domain || rest.length || REAL_DOMAINS.has(domain)) return '';
  const meant = domain === 'gmail.fr' ? 'gmail.com' : MAIL_DOMAINS.find((known) => oneSlip(domain, known));
  return meant ? `${email.trim().split('@')[0]}@${meant}` : '';
}

/**
 * The WhatsApp address of someone who left a phone number: as typed with its country
 * code, or a ten-digit Ivorian number. '' when the country can't be told.
 */
export function whatsappOf(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (/^\s*(\+|00)/.test(phone)) return digits.length >= 10 ? `https://wa.me/${digits.replace(/^00/, '')}` : '';
  if (/^2250\d{9}$/.test(digits)) return `https://wa.me/${digits}`;
  return /^0\d{9}$/.test(digits) ? `https://wa.me/225${digits}` : '';
}
