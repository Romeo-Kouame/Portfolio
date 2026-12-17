import { Archivo } from 'next/font/google';

// One family, as in a build-instruction book: black and slightly wide for the
// step numbers and titles, regular for reading. Variable, so one file.
// The back-office face lives in admin/fonts.ts: declared here, it would be
// preloaded on every public page too.
export const archivo = Archivo({
  subsets: ['latin'],
  axes: ['wdth'],
  variable: '--font-archivo',
  display: 'swap',
});
