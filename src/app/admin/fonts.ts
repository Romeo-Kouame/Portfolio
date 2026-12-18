import { Mona_Sans } from 'next/font/google';

// The back-office keeps its own face; only /admin loads it.
export const mona = Mona_Sans({
  subsets: ['latin'],
  axes: ['wdth'],
  variable: '--font-mona',
  display: 'swap',
});
