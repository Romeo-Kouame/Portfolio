import { Mona_Sans } from 'next/font/google';

// One family; its width axis is the voice. Fully extended for titles, normal
// for reading, so a title can open or close without changing typeface.
export const mona = Mona_Sans({
  subsets: ['latin'],
  axes: ['wdth'],
  variable: '--font-mona',
  display: 'swap',
});
