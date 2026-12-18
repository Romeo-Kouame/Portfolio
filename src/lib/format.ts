import { LOCALE_TAG, pick } from './i18n';
import type { Lang, Localized, Project } from './types';

const MONTHS: Record<Lang, string[]> = {
  fr: ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'],
  en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
};

/** "2025-06" -> "juin 2025"; plain years and free text pass through. */
export function formatMonth(value: string | undefined, lang: Lang, presentLabel: string): string {
  if (!value) return '';
  if (value === 'Present') return presentLabel;
  const match = /^(\d{4})-(\d{2})$/.exec(value);
  if (!match) return value;
  return `${MONTHS[lang][Number(match[2]) - 1] ?? ''} ${match[1]}`.trim();
}

export function formatPeriod(start: string | undefined, end: string | undefined, lang: Lang, presentLabel: string): string {
  const from = formatMonth(start, lang, presentLabel);
  const to = formatMonth(end, lang, presentLabel);
  if (from && to && from !== to) return `${from} – ${to}`;
  return from || to;
}

/** Machine-readable date for <time>, when the value is one. */
export function isoMonth(value: string | undefined): string | undefined {
  if (!value) return undefined;
  return /^\d{4}(-\d{2})?$/.test(value) ? value : undefined;
}

export function formatDate(iso: string, lang: Lang): string {
  return new Date(iso).toLocaleDateString(LOCALE_TAG[lang], { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Africa/Abidjan' });
}

export interface Figure {
  value: string;
  label: string;
}

/** Headline figures typed as one "value | label" per line. */
export function parseFigures(value: Localized | undefined, lang: Lang): Figure[] {
  return pick(value, lang)
    .split('\n')
    .map((line) => line.split('|').map((part) => part.trim()))
    .filter(([v, l]) => v && l)
    .map(([v, l]) => ({ value: v, label: l }));
}

/** One step per line. */
export function parseLines(value: Localized | undefined, lang: Lang): string[] {
  return pick(value, lang)
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
}

/** First sentence of a paragraph, for summaries. */
export function firstSentence(text: string): string {
  const match = /^(.+?[.!?])(\s|$)/.exec(text.trim());
  return (match ? match[1] : text).trim();
}

/** The sentences of a text, keeping "2.5" or "v1.2" in one piece. */
export function sentences(text: string): string[] {
  const out: string[] = [];
  let rest = text.replace(/\s+/g, ' ').trim();
  while (rest) {
    const match = /^(.+?[.!?])(\s|$)/.exec(rest);
    const sentence = match ? match[1] : rest;
    out.push(sentence.trim());
    rest = rest.slice(sentence.length).trim();
  }
  return out;
}

/** Counts of tests or of lines of code: true, but they tell a visitor nothing. */
const BUILD_STATS = /\b\d[\d\s.,]*\s*(tests?|lignes?|lines?)\b/i;

/** The first sentence that says what the work did, skipping build statistics. */
export function tellingSentence(text: string): string {
  const all = sentences(text);
  return all.find((sentence) => !BUILD_STATS.test(sentence)) ?? all[0] ?? '';
}

export function displayUrl(url: string): string {
  return url
    .trim()
    .replace(/^https?:\/\//i, '')
    .replace(/^www\./i, '')
    .replace(/\/+$/, '');
}

// Links typed in the back-office are often missing their protocol. Without
// one, the browser treats the href as a path on this site.
export function externalUrl(url: string | undefined): string {
  if (!url) return '';
  const trimmed = url.trim();
  if (/^(https?:|mailto:|tel:)/i.test(trimmed) || trimmed.startsWith('/') || trimmed.startsWith('#')) return trimmed;
  return `https://${trimmed.replace(/^\/+/, '')}`;
}

/** "Polo ESATIC — API de vente…" -> "Polo ESATIC". */
export function shortName(project: Pick<Project, 'projectName'>): string {
  return project.projectName.split(' — ')[0];
}

/** "Polo ESATIC — API de vente…" -> "API de vente…". */
export function subtitle(project: Pick<Project, 'projectName'>): string {
  return project.projectName.split(' — ').slice(1).join(' — ');
}

export function slugify(text: string): string {
  return text
    .split(' — ')[0]
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function telHref(phone: string): string {
  return `tel:${phone.replace(/[^\d+]/g, '')}`;
}

/** "+2250798419730" -> "+225 07 98 41 97 30". */
export function formatPhone(phone: string): string {
  const digits = phone.replace(/[^\d+]/g, '');
  const match = /^\+225(\d{10})$/.exec(digits);
  if (!match) return phone;
  return `+225 ${match[1].replace(/(\d{2})(?=\d)/g, '$1 ')}`;
}

export interface StackLine {
  name: string;
  why: string;
}

/** "Technology | why" per line; a line without a reason keeps only the name. */
export function parseStack(value: Localized | undefined, lang: Lang): StackLine[] {
  return pick(value, lang)
    .split('\n')
    .map((line) => line.split('|').map((part) => part.trim()))
    .filter(([name]) => name)
    .map(([name, ...rest]) => ({ name, why: rest.join(' | ') }));
}

/** Minutes to read a text at about 200 words a minute, never less than one. */
export function readingMinutes(texts: string[]): number {
  const words = texts.join(' ').split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}

/** A description cut on a word boundary, for meta tags. */
export function truncate(text: string, max = 158): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max - 1);
  return `${cut.slice(0, cut.lastIndexOf(' ')).replace(/[\s,;:.–-]+$/, '')}…`;
}
