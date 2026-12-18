/**
 * Where a visit came from, in a few broad kinds: enough to know whether the
 * LinkedIn post or the CV brings people, without following anyone.
 * A link can say it outright with ?ref=linkedin (or utm_source=linkedin).
 */
export const SOURCES = ['linkedin', 'github', 'search', 'whatsapp', 'social', 'cv', 'qr', 'mail', 'direct', 'other'] as const;
export type Source = (typeof SOURCES)[number];

export const SOURCE_NAMES: Record<Source, string> = {
  linkedin: 'LinkedIn',
  github: 'GitHub',
  search: 'Moteurs de recherche',
  whatsapp: 'WhatsApp',
  social: 'Autres réseaux',
  cv: 'CV',
  qr: 'QR code',
  mail: 'E-mail',
  direct: 'Accès direct',
  other: 'Autres sites',
};

export function isSource(value: string): value is Source {
  return (SOURCES as readonly string[]).includes(value);
}

/** Reads the visit's origin from the address first, then from the page that linked here. */
export function sourceOf(search: string, referrer: string, ownHost: string): Source {
  const params = new URLSearchParams(search);
  const tagged = (params.get('ref') || params.get('utm_source') || '').toLowerCase();
  if (isSource(tagged)) return tagged;
  let host = '';
  try {
    host = referrer ? new URL(referrer).hostname.toLowerCase() : '';
  } catch {
    host = '';
  }
  if (!host || host === ownHost) return 'direct';
  if (/(^|\.)linkedin\.|(^|\.)lnkd\.in$/.test(host)) return 'linkedin';
  if (/(^|\.)github\.(com|io)$/.test(host)) return 'github';
  // Webmail before search engines: mail.google.com is Gmail, not a search.
  if (/^(mail|webmail)\.|(^|\.)outlook\.(live|office)\.com$/.test(host)) return 'mail';
  if (/(^|\.)(google|bing|duckduckgo|qwant|yahoo|ecosia|yandex)\./.test(host)) return 'search';
  if (/(^|\.)(whatsapp\.com|wa\.me)$/.test(host)) return 'whatsapp';
  if (/(^|\.)(facebook|instagram|twitter|x|t|threads|tiktok|youtube)\.(com|co|net)$|(^|\.)fb\.com$/.test(host)) return 'social';
  return 'other';
}
