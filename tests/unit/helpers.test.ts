import { describe, expect, it } from 'vitest';
import { pageName, suggestEmail, whatsappFrom, whatsappOf, whatsappUrl, whatsappWith } from '@/lib/contact';
import { vcard } from '@/lib/vcard';
import { sniffType, svgHasCode } from '@/server/fileType';
import { checkLinks, isPrivateAddress } from '@/server/links';

describe('WhatsApp address', () => {
  const phone = '+225 07 98 41 97 30';
  it('puts back the missing 0', () => {
    expect(whatsappUrl({ whatsapp: 'https://wa.me/225798419730', phone })).toBe('https://wa.me/2250798419730');
  });
  it('leaves any other address alone', () => {
    for (const whatsapp of ['', 'https://wa.me/2250798419730', 'https://wa.me/33612345678']) expect(whatsappUrl({ whatsapp, phone })).toBe(whatsapp);
  });
  it('writes the first line', () => {
    expect(whatsappWith('https://wa.me/225?text=x', 'À propos de')).toBe('https://wa.me/225?text=%C3%80%20propos%20de');
  });
});

describe('a mistyped e-mail address', () => {
  it('suggests the usual provider', () => {
    expect(suggestEmail('Awa@gmial.com')).toBe('Awa@gmail.com');
    for (const typed of ['gmai.com', 'gmaill.com', 'gmail.con', 'gmail.co', 'gmail.fr']) expect(suggestEmail(`a@${typed}`)).toBe('a@gmail.com');
    expect(suggestEmail('a@yaho.fr')).toBe('a@yahoo.fr');
    expect(suggestEmail('a@hotmial.com')).toBe('a@hotmail.com');
  });
  it('leaves real addresses alone', () => {
    for (const real of ['gmail.com', 'ymail.com', 'mail.com', 'yahoo.com', 'esatic.edu.ci', 'entreprise.ci', 'live.fr', ''])
      expect(suggestEmail(`a@${real}`)).toBe('');
    expect(suggestEmail('pas-une-adresse')).toBe('');
  });
});

describe('answering on WhatsApp', () => {
  it('reads the number a visitor typed', () => {
    expect(whatsappOf('07 98 41 97 30')).toBe('https://wa.me/2250798419730');
    expect(whatsappOf('+225 07 98 41 97 30')).toBe('https://wa.me/2250798419730');
    expect(whatsappOf('2250798419730')).toBe('https://wa.me/2250798419730');
    expect(whatsappOf('0033 6 12 34 56 78')).toBe('https://wa.me/33612345678');
  });
  it('offers nothing when the country is unknown', () => {
    for (const phone of ['', '612345678', '98419730', '+225']) expect(whatsappOf(phone)).toBe('');
  });
});

describe('contact card', () => {
  it('names, escapes and skips what is missing', () => {
    const card = vcard({ name: 'Adjoussou Roméo Kouamé', address: 'Abidjan, Côte d’Ivoire', phone: '+225 07 98' });
    expect(card).toContain('N:Kouamé;Adjoussou Roméo;;;\r\n');
    expect(card).toContain('Abidjan\\, Côte d’Ivoire');
    expect(card).toContain('TEL;TYPE=CELL:+2250798\r\n');
    expect(card).not.toContain('EMAIL');
    expect(card.endsWith('END:VCARD\r\n')).toBe(true);
  });
});

describe('uploaded files', () => {
  const bytes = (text: string) => new TextEncoder().encode(text);
  it('recognises a file by its content', () => {
    expect(sniffType(new Uint8Array([0xff, 0xd8, 0xff, 0xe0]))).toBe('image/jpeg');
    expect(sniffType(bytes('%PDF-1.7'))).toBe('application/pdf');
    expect(sniffType(bytes('<?xml version="1.0"?><svg xmlns="x"></svg>'))).toBe('image/svg+xml');
    expect(sniffType(bytes('<html><body>'))).toBeNull();
    expect(sniffType(bytes(''))).toBeNull();
  });
  it('spots code in an SVG', () => {
    expect(svgHasCode('<svg onload="x()">')).toBe(true);
    expect(svgHasCode('<svg><script>')).toBe(true);
    expect(svgHasCode('<svg><path d="M0 0"/></svg>')).toBe(false);
  });
});

describe('link check', () => {
  it('knows private addresses', () => {
    for (const ip of ['127.0.0.1', '10.1.2.3', '192.168.0.1', '172.20.0.1', '169.254.169.254', '::1', 'fd00::1', '::ffff:127.0.0.1'])
      expect(isPrivateAddress(ip)).toBe(true);
    for (const ip of ['8.8.8.8', '172.32.0.1', '2606:4700::1111']) expect(isPrivateAddress(ip)).toBe(false);
  });
  it('never knocks on them', async () => {
    const links = await checkLinks(['http://127.0.0.1:1/', 'http://169.254.169.254/latest', 'http://2130706433/', 'file:///etc/passwd']);
    expect(links.map((link) => link.detail)).toEqual(Array(4).fill('adresse refusée'));
  });
});

describe('error reports', () => {
  it('never keep a visitor’s e-mail address', async () => {
    const { maskEmails } = await import('@/server/report');
    expect(maskEmails('Invalid sender jane.doe+cv@example.co.uk in form')).toBe('Invalid sender [e-mail] in form');
    expect(maskEmails('/contact?email=jane@example.com&x=1')).toBe('/contact?email=[e-mail]&x=1');
    expect(maskEmails('nothing to hide')).toBe('nothing to hide');
  });
});

describe('a WhatsApp message names the page it is sent from', () => {
  const text = { plain: 'Bonjour', about: 'Bonjour, je viens de lire « {page} »' };

  it('says hello from the home page, and names an inner page', () => {
    expect(whatsappFrom('https://wa.me/2250700000000', text)).toBe('https://wa.me/2250700000000?text=Bonjour');
    expect(decodeURIComponent(whatsappFrom('https://wa.me/2250700000000', text, 'Parcours'))).toContain('« Parcours »');
  });

  it('takes the site name off a page title', () => {
    expect(pageName('Parcours · Adjoussou Roméo Kouamé', 'Roméo Kouamé')).toBe('Parcours');
    expect(pageName('Polo ESATIC – Adjoussou Roméo Kouamé', 'Roméo Kouamé')).toBe('Polo ESATIC');
  });
});
