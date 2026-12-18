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
