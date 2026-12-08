import { Bricolage_Grotesque, Geist_Mono } from 'next/font/google';

// The voice: a grotesque with ink traps and an optical-size axis, wide and
// heavy at display sizes, calm at reading sizes.
export const bricolage = Bricolage_Grotesque({
  subsets: ['latin'],
  axes: ['opsz', 'wdth'],
  variable: '--font-bricolage',
  display: 'swap',
});

// The till printer: receipt data only (references, dates, figures).
export const geistMono = Geist_Mono({
  subsets: ['latin'],
  weight: ['400', '600'],
  variable: '--font-geist-mono',
  display: 'swap',
});
