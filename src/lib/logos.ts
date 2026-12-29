/** The logos of the schools and companies of the career, and the letters shown when there is none. */
export interface PlaceLogo {
  src: string;
  /** Empty when the name is already written next to the logo. */
  alt: string;
  width: number;
  height: number;
  /** A round or square crest needs more height than a word to be read; "full" has its own background. */
  crest?: 'paper' | 'full';
}

export interface PlaceMark {
  logos: PlaceLogo[];
  letters: string;
}

// Official files: SAID's press kit, mandigo-sarl.com, esatic.ci, estia.fr; the owner's own for EPCT and the lycée.
const KNOWN: (Omit<PlaceLogo, 'alt'> & { name: string; match: RegExp })[] = [
  { name: 'SAID', match: /\bSAID\b/, src: '/images/logos/said.svg', width: 1602, height: 299 },
  { name: 'Mandigo', match: /\bmandigo\b/i, src: '/images/logos/mandigo.webp', width: 198, height: 112 },
  { name: 'ESATIC', match: /\bESATIC\b/, src: '/images/logos/esatic.webp', width: 449, height: 112 },
  { name: 'ESTIA', match: /\bESTIA\b/, src: '/images/logos/estia.webp', width: 257, height: 112 },
  { name: 'EPCT', match: /\bEPCT\b/, src: '/images/logos/epct.webp', width: 236, height: 214, crest: 'full' },
  { name: 'LMGOK', match: /lycée moderne.*katiola|\bLMGOK\b/i, src: '/images/logos/lmgok.webp', width: 166, height: 170, crest: 'paper' },
];

/** "EPCT, Bouaké" gives EPCT, "Hôpital Général (EPHR)" gives EPHR, "Lycée Moderne G. O. Koné" gives LMGOK. */
export function lettersOf(place: string): string {
  const acronym = /\(([A-Z]{2,6})\)/.exec(place) || /^([A-Z]{2,6})(?![\p{L}])/u.exec(place.trim());
  if (acronym) return acronym[1];
  const name = place.split(',')[0].trim();
  const capitals = [...name.matchAll(/(?<!\p{L})\p{Lu}/gu)].map((match) => match[0]).join('');
  return capitals.length > 1 ? capitals.slice(0, 5) : name.slice(0, 2);
}

/**
 * The mark of a place: the file chosen in the admin first, then the official logos known here,
 * then its letters. `partner` names a school that takes part without being in the place's name.
 */
export function placeMark(place: string, chosen?: string, partner = ''): PlaceMark {
  const letters = lettersOf(place);
  if (chosen) return { logos: [{ src: chosen, alt: '', width: 160, height: 64 }], letters };
  const logos = KNOWN.filter((logo) => logo.match.test(`${place} ${partner}`)).map(({ name, match, ...file }) => ({
    ...file,
    alt: match.test(place) ? '' : name,
  }));
  return { logos, letters };
}

/** ESATIC's Master in Big Data and AI is BIHAR, ESTIA's own programme: both schools show. */
export function partnerSchool(diploma: string, field: string, institution: string): string {
  return /\bESATIC\b/.test(institution) && /^master/i.test(diploma) && /big data/i.test(field) ? 'ESTIA' : '';
}
