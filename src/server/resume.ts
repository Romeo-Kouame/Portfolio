import 'server-only';
import { unstable_cache } from 'next/cache';
import { SITE_URL } from '@/lib/site';
import type { Lang } from '@/lib/types';
import { CONTENT_TAG } from './sections';

const readSize = unstable_cache(
  async (url: string): Promise<number | null> => {
    try {
      const res = await fetch(url, { method: 'HEAD', signal: AbortSignal.timeout(4000) });
      const type = res.headers.get('content-type') || '';
      return res.ok && type.includes('pdf') ? Number(res.headers.get('content-length')) || null : null;
    } catch {
      return null;
    }
  },
  ['resume-size'],
  { tags: [CONTENT_TAG], revalidate: 86400 },
);

/** "PDF, 96 Ko", or just "PDF" when the file does not say. */
export async function resumeNote(url: string | undefined, lang: Lang): Promise<string> {
  if (!url) return '';
  const bytes = await readSize(url.startsWith('/') ? `${SITE_URL}${url}` : url);
  if (!bytes) return 'PDF';
  const kilo = Math.max(1, Math.round(bytes / 1024));
  return lang === 'fr' ? `PDF, ${kilo} Ko` : `PDF, ${kilo} KB`;
}
