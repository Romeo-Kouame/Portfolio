import { describe, expect, it } from 'vitest';
import { sourceOf } from '@/lib/sources';

const HOST = 'romeo-kouame.vercel.app';

describe('where a visit comes from', () => {
  it('trusts a tag in the address first', () => {
    expect(sourceOf('?ref=cv', 'https://www.google.com/', HOST)).toBe('cv');
    expect(sourceOf('?utm_source=LinkedIn', '', HOST)).toBe('linkedin');
  });

  it('ignores a tag it does not know', () => {
    expect(sourceOf('?ref=<script>', '', HOST)).toBe('direct');
  });

  it('reads the page that linked here', () => {
    expect(sourceOf('', 'https://www.linkedin.com/feed/', HOST)).toBe('linkedin');
    expect(sourceOf('', 'https://lnkd.in/abc', HOST)).toBe('linkedin');
    expect(sourceOf('', 'https://github.com/Romeo-Kouame', HOST)).toBe('github');
    expect(sourceOf('', 'https://www.google.ci/', HOST)).toBe('search');
    expect(sourceOf('', 'https://web.whatsapp.com/', HOST)).toBe('whatsapp');
    expect(sourceOf('', 'https://t.co/xyz', HOST)).toBe('social');
    expect(sourceOf('', 'https://mail.google.com/', HOST)).toBe('mail');
    expect(sourceOf('', 'https://outlook.live.com/mail/', HOST)).toBe('mail');
    expect(sourceOf('', 'https://example.org/blog', HOST)).toBe('other');
  });

  it('counts its own pages and no referrer as direct', () => {
    expect(sourceOf('', `https://${HOST}/projets`, HOST)).toBe('direct');
    expect(sourceOf('', '', HOST)).toBe('direct');
  });
});
