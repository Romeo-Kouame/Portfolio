// Section keys the content API accepts. "list" sections store an array of
// entries (each with an id); "object" sections store a single object.
export const SECTIONS = {
  header: 'object',
  about: 'object',
  contactInfo: 'object',
  skills: 'list',
  experiences: 'list',
  education: 'list',
  projects: 'list',
  services: 'list',
  achievements: 'list',
  siteCopy: 'object',
  languages: 'list',
  certifications: 'list',
  theme: 'object',
  testimonials: 'list',
  uses: 'list',
} as const;

export type SectionKey = keyof typeof SECTIONS;

export function isValidSection(key: string): key is SectionKey {
  return Object.prototype.hasOwnProperty.call(SECTIONS, key);
}

export function isListSection(key: SectionKey): boolean {
  return SECTIONS[key] === 'list';
}

/** Cache tag of everything the public pages read from the database. */
export const CONTENT_TAG = 'content';
