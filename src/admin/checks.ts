import type { Bilingual, Entry, FieldConfig, GalleryImage } from './types';

const text = (value: unknown) => (typeof value === 'string' ? value.trim() : '');

/** Fields written in French only: the English pages then show the French text. */
export function missingEnglish(fields: FieldConfig[], entry: Entry): string[] {
  return fields
    .filter((field) => field.type.startsWith('bilingual'))
    .filter((field) => {
      const value = entry[field.key];
      if (typeof value === 'string') return Boolean(value.trim());
      const pair = (value || {}) as Bilingual;
      return Boolean(text(pair.fr)) && !text(pair.en);
    })
    .map((field) => field.label.split(/[:(,]/)[0].trim());
}

/** How many pictures say nothing to someone who can't see them. */
export function missingAlt(fields: FieldConfig[], entry: Entry): number {
  return fields
    .filter((field) => field.type === 'gallery')
    .flatMap((field) => (Array.isArray(entry[field.key]) ? (entry[field.key] as GalleryImage[]) : []))
    .filter((image) => image?.url && !text(image.alt?.fr)).length;
}

/** An entry with a gallery and nothing in it: its card and its share image fall back to a drawing. */
export function missingPicture(fields: FieldConfig[], entry: Entry): boolean {
  // The first gallery holds the screenshots; the others (traces of the work) never reach a card.
  const gallery = fields.find((field) => field.type === 'gallery');
  if (!gallery) return false;
  const images = Array.isArray(entry[gallery.key]) ? (entry[gallery.key] as GalleryImage[]) : [];
  return !images.some((image) => image?.url);
}

const LINK_FIELDS = [
  'demo',
  'video',
  'code',
  'url',
  'github',
  'linkedIn',
  'facebook',
  'instagram',
  'twitter',
  'youtube',
  'medium',
  'stackOverflow',
  'gitlab',
  'booking',
];

/** Every web address of an entry, with the protocol the site adds when it was left out. */
export function linksOf(entries: Entry[]): string[] {
  const found = entries
    .flatMap((entry) => LINK_FIELDS.map((key) => text(entry[key])))
    .filter((url) => url && !url.startsWith('/') && !/^(mailto|tel):/i.test(url));
  return [...new Set(found.map((url) => (/^https?:/i.test(url) ? url : `https://${url}`)))];
}

export interface Change {
  /** What changed: a field, or "Projet › champ". */
  where: string;
  before: string;
  after: string;
}

function show(value: unknown): string {
  if (value === null || value === undefined || value === '') return '(vide)';
  if (typeof value === 'boolean') return value ? 'oui' : 'non';
  if (Array.isArray(value)) {
    if (value.length === 0) return '(vide)';
    return value.every((item) => typeof item === 'string') ? value.join(', ') : `${value.length} élément${value.length > 1 ? 's' : ''}`;
  }
  if (typeof value === 'object') {
    const parts = Object.entries(value).filter(([, part]) => part);
    return parts.length === 0
      ? '(vide)'
      : parts.map(([key, part]) => `${key.toUpperCase()} : ${typeof part === 'string' ? part : JSON.stringify(part)}`).join(' / ');
  }
  return String(value);
}

const same = (a: unknown, b: unknown) => show(a) === show(b) && JSON.stringify(a ?? '') === JSON.stringify(b ?? '');
// A missing field, an empty one and an empty pair all read the same on the site.
const empty = (value: unknown) => show(value) === '(vide)';

function compareEntry(now: Entry, then: Entry, names: Map<string, string>, prefix = ''): Change[] {
  return [...new Set([...Object.keys(now), ...Object.keys(then)])]
    .filter((key) => key !== 'id' && !same(now[key], then[key]) && !(empty(now[key]) && empty(then[key])))
    .map((key) => ({ where: `${prefix}${names.get(key) || key}`, before: show(now[key]), after: show(then[key]) }));
}

/** What would change on the site if the earlier version came back. */
export function compareVersions(current: unknown, earlier: unknown, fields: FieldConfig[], label: (item: Entry) => string): Change[] {
  const names = new Map(fields.map((field) => [field.key, field.label.split(/[:(]/)[0].trim()]));
  if (!Array.isArray(current) || !Array.isArray(earlier)) return compareEntry((current || {}) as Entry, (earlier || {}) as Entry, names);

  const now = current as Entry[];
  const then = earlier as Entry[];
  const changes: Change[] = [];
  for (const item of then) {
    const match = now.find((other) => other.id === item.id);
    if (!match) changes.push({ where: label(item), before: '(absent)', after: 'revient' });
    else changes.push(...compareEntry(match, item, names, `${label(match)} › `));
  }
  for (const item of now) if (!then.some((other) => other.id === item.id)) changes.push({ where: label(item), before: 'présent', after: '(retiré)' });
  const kept = (list: Entry[], others: Entry[]) => list.filter((item) => others.some((other) => other.id === item.id)).map((item) => item.id);
  if (kept(now, then).join() !== kept(then, now).join()) changes.push({ where: 'Ordre de la liste', before: 'actuel', after: 'différent' });
  return changes;
}
