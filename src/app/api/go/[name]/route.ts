import { NextResponse } from 'next/server';
import { getContent } from '@/lib/content';
import { whatsappUrl } from '@/lib/contact';
import { externalUrl } from '@/lib/format';

/**
 * Short addresses to say out loud or print on a CV: /wa, /github, /linkedin…
 * Each one follows what the admin holds today, so a new number or profile
 * never leaves an old link behind. /cv is the site's own CV page.
 */
const TARGETS: Record<string, (content: Awaited<ReturnType<typeof getContent>>) => string | undefined> = {
  wa: (content) => whatsappUrl(content.contact),
  whatsapp: (content) => whatsappUrl(content.contact),
  github: (content) => content.contact.github,
  linkedin: (content) => content.contact.linkedIn,
  facebook: (content) => content.contact.facebook,
  instagram: (content) => content.contact.instagram,
};

export async function GET(request: Request, { params }: RouteContext<'/api/go/[name]'>) {
  const { name } = await params;
  const find = TARGETS[name.toLowerCase()];
  const target = find ? externalUrl(find(await getContent()) || '') : '';
  // Unknown or empty: the home page is a better landing than an error.
  const destination = target || new URL('/', request.url).toString();
  return NextResponse.redirect(destination, { status: 307, headers: { 'Cache-Control': 'public, s-maxage=3600' } });
}
