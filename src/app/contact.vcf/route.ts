import { getContent } from '@/lib/content';
import { pick } from '@/lib/i18n';
import { SITE_URL } from '@/lib/site';
import { vcard } from '@/lib/vcard';

export const revalidate = 3600;

/** The contact card a phone can save in one tap. */
export async function GET() {
  const { header, contact, experiences } = await getContent();
  const card = vcard({
    name: header.name,
    title: pick(header.title, 'fr'),
    company: experiences.find((item) => item.endYear === 'Present')?.company,
    email: contact.email,
    phone: contact.phone,
    address: pick(contact.address, 'fr'),
    urls: [SITE_URL, contact.linkedIn, contact.github],
  });
  return new Response(card, {
    headers: { 'Content-Type': 'text/vcard; charset=utf-8', 'Content-Disposition': 'attachment; filename="romeo-kouame.vcf"' },
  });
}
