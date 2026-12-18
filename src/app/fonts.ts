import { Inter } from 'next/font/google';
import localFont from 'next/font/local';

// Two voices: Apfel Grotezk (Collletttivo, SIL OFL, see fonts/apfel/LICENSE)
// for the headlines, Inter for reading. The back-office uses the same two.
export const apfel = localFont({
  src: [
    { path: './fonts/apfel/apfel-grotezk-latin-400-normal.woff2', weight: '400', style: 'normal' },
    { path: './fonts/apfel/apfel-grotezk-latin-700-normal.woff2', weight: '700', style: 'normal' },
  ],
  variable: '--font-apfel',
  display: 'swap',
  fallback: ['system-ui', 'sans-serif'],
});

export const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});
