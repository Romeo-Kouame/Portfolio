export interface Card {
  name: string;
  title?: string;
  company?: string;
  email?: string;
  phone?: string;
  address?: string;
  urls?: (string | undefined)[];
}

const escape = (value: string) => value.replace(/[\\;,]/g, (sign) => `\\${sign}`).replace(/\r?\n/g, '\\n');

/** A vCard 3.0, the version every phone reads. The family name is the last word. */
export function vcard({ name, title, company, email, phone, address, urls = [] }: Card): string {
  const words = name.trim().split(/\s+/);
  const family = words[words.length - 1];
  const given = words.slice(0, -1).join(' ');
  const lines = [
    'BEGIN:VCARD',
    'VERSION:3.0',
    `N:${escape(family)};${escape(given)};;;`,
    `FN:${escape(name)}`,
    title && `TITLE:${escape(title)}`,
    company && `ORG:${escape(company)}`,
    email && `EMAIL;TYPE=INTERNET:${escape(email)}`,
    phone && `TEL;TYPE=CELL:${phone.replace(/[^\d+]/g, '')}`,
    address && `ADR;TYPE=WORK:;;;${escape(address)};;;`,
    ...urls.map((url) => url && `URL:${url}`),
    'END:VCARD',
  ];
  return `${lines.filter(Boolean).join('\r\n')}\r\n`;
}
