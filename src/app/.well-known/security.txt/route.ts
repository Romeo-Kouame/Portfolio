import { getContent } from '@/lib/content';
import { SITE_URL } from '@/lib/site';

export const revalidate = 86400;

/** Where to report a security problem (RFC 9116). The expiry moves on by itself. */
export async function GET() {
  const { contact } = await getContent();
  const lines = [
    `Contact: ${contact.email ? `mailto:${contact.email}` : `${SITE_URL}/contact`}`,
    `Expires: ${new Date(Date.now() + 180 * 24 * 60 * 60 * 1000).toISOString()}`,
    'Preferred-Languages: fr, en',
    `Canonical: ${SITE_URL}/.well-known/security.txt`,
    '',
  ];
  return new Response(lines.join('\n'), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
