// Shapes of the content stored in the database (one JSON document per
// section) and edited from /admin. Older entries may hold a plain string
// where a bilingual value is expected, so every text field accepts both.

export type Lang = 'fr' | 'en';

export type Localized = { fr?: string; en?: string } | string;

export interface Header {
  name: string;
  tagline?: Localized;
  title?: Localized;
  description?: Localized;
  photoUrl?: string;
  resumeUrl?: string;
  /** English CV, offered on the English pages when present. */
  resumeUrlEn?: string;
  availabilityStatus?: 'available' | 'busy' | string;
  availabilityLabel?: Localized;
  /** What kind of role or mission is wanted (type, place, remote). */
  seeking?: Localized;
  /** When a new role could start, as typed (e.g. "Janvier 2027"). */
  availableFrom?: Localized;
  /** Longer text for the About page. */
  about?: Localized;
  /** One interest per line. */
  interests?: Localized;
}

export interface ContactInfo {
  email?: string;
  phone?: string;
  address?: Localized;
  github?: string;
  linkedIn?: string;
  whatsapp?: string;
  facebook?: string;
  instagram?: string;
  twitter?: string;
  youtube?: string;
  medium?: string;
  blogger?: string;
  stackOverflow?: string;
  codepen?: string;
  reddit?: string;
  gitlab?: string;
  /** Page where a visitor can pick a meeting time. */
  booking?: string;
  [key: string]: unknown;
}

export type SkillCategory = 'backend' | 'frontend' | 'database' | 'devops' | 'design' | 'other';

export interface Skill {
  id: number;
  name: string;
  description?: Localized;
  category?: SkillCategory | string;
  iconUrl?: string;
}

export interface Experience {
  id: number;
  company: string;
  /** Logo file; without one, the official logo known by the code shows (lib/logos.ts). */
  logoUrl?: string;
  jobtitle?: Localized;
  startYear?: string;
  endYear?: string;
  context?: Localized;
  role?: Localized;
  responsibilities?: Localized;
  technologies?: string[];
  results?: Localized;
}

export interface Education {
  id: number;
  diploma?: Localized;
  course?: Localized;
  field?: Localized;
  institution?: Localized;
  /** Logo file; without one, the official logo known by the code shows (lib/logos.ts). */
  logoUrl?: string;
  level?: Localized;
  specialization?: Localized;
  startYear?: string;
  endYear?: string;
  /** Master's thesis or final-year project subject. */
  thesis?: Localized;
}

export interface Certification {
  id: number;
  name?: Localized;
  issuer?: string;
  date?: string;
  url?: string;
}

export interface UsesItem {
  id: number;
  name?: string;
  category?: Localized;
  description?: Localized;
}

export type ProjectStatus = '' | 'delivered' | 'in-progress' | 'prototype' | 'concept';

export interface ProjectImage {
  url: string;
  /** A tiny blurred copy, shown while the picture loads. */
  blur?: string;
  alt?: Localized;
  caption?: Localized;
}

/**
 * A project page tells, in order: the problem met, the solution, the stack
 * and why each piece was chosen, how long it took, and where to see it.
 */
export interface Project {
  id: number;
  projectName: string;
  date?: string;
  featured?: boolean;
  /** Kept online but out of the lists. */
  archived?: boolean;
  /** What it does, in one plain sentence: shown first in the gallery. */
  summary?: Localized;
  /** Who it is for: the real users. */
  audience?: Localized;
  /** Broad sector, for the filter (e.g. Santé, Éducation). */
  sector?: Localized;
  /** Who did what: solo, pair, team, lead. */
  role?: Localized;
  /** How long it took, as typed (e.g. "3 jours"). */
  duration?: Localized;
  /** One technology per line, "Technology | why it was chosen". */
  stackWhy?: Localized;
  /** A video walkthrough (YouTube, Vimeo or a video file). */
  video?: string;
  status?: ProjectStatus | string;
  domain?: Localized;
  figures?: Localized;
  proof?: Localized;
  projectDesc?: Localized;
  tags?: string[];
  code?: string;
  demo?: string;
  logoUrl?: string;
  images?: ProjectImage[];
  imageUrl?: string;
  problem?: Localized;
  architecture?: Localized;
  solution?: Localized;
  difficulties?: Localized;
  result?: Localized;
  /** The problem in one short sentence, for the cards: « Vendre sans compte client ». */
  hook?: Localized;
  /** What it lets people do, three short lines, for its card. */
  points?: Localized;
  /** Who else worked on it, and on what: the owner's part is in `role`. */
  team?: Localized;
  /** One step per line, "Comprendre | what was really done" (the steps of copy.method). */
  approach?: Localized;
  /** An idea held at the start that turned out wrong, and what showed it. */
  assumption?: Localized;
  /** What it changed for the user, on one line: "before | after". */
  change?: Localized;
  /** One date per line, "18 nov. | what was done". */
  timeline?: Localized;
  /** Sketches, boards, diagrams: the work before the screens. */
  traces?: ProjectImage[];
  /** What weighed on the choices: time, budget, network, devices. */
  constraints?: Localized;
  /** One decision per line, "This rather than that | why". */
  decisions?: Localized;
  /** What would be done differently today. */
  lessons?: Localized;
  /** Why the code can't be shown, when there is no link to it. */
  codeNote?: Localized;
  /** A few lines of real code worth showing. */
  snippet?: string;
  snippetNote?: Localized;
  flowTitle?: Localized;
  flow?: Localized;
}

export interface Language {
  id: number;
  name?: Localized;
  level?: string;
}

export interface Testimonial {
  id: number;
  quote?: Localized;
  name?: string;
  role?: Localized;
}

/** Everything the public site renders, after merging database and defaults. */
export interface SiteContent {
  header: Header;
  contact: ContactInfo;
  skills: Skill[];
  experiences: Experience[];
  education: Education[];
  projects: Project[];
  languages: Language[];
  testimonials: Testimonial[];
  certifications: Certification[];
  uses: UsesItem[];
  updatedAt: string | null;
}
