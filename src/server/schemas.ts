import { z } from 'zod';
import type { SectionKey } from './sections';

// What each section may hold once saved from /admin. Unknown keys are kept
// (older entries carry fields the site no longer reads), but every field the
// site does read must have the right shape, and links can only be web
// addresses or paths on this site.

const MAX_TEXT = 20_000;

const text = z.string().max(MAX_TEXT);
const localized = z.union([text, z.looseObject({ fr: text.optional(), en: text.optional() })]);
const optionalText = text.optional().nullable();

// "https://…", "http://…", "mailto:…", "/files/cv.pdf", or empty. Never "javascript:".
const link = z
  .string()
  .max(2_000)
  .refine((value) => value === '' || /^(https?:\/\/|mailto:|\/(?!\/))/i.test(value.trim()) || /^[\w.-]+\.[a-z]{2,}(\/.*)?$/i.test(value.trim()), {
    message: 'Lien invalide : utilisez une adresse web (https://…) ou un chemin du site (/…).',
  });
const optionalLink = link.optional().nullable();

const month = z.string().max(40).optional().nullable();

const id = z.number().int().nonnegative();

const header = z.looseObject({
  name: z.string().max(200),
  tagline: localized.optional(),
  title: localized.optional(),
  description: localized.optional(),
  photoUrl: optionalLink,
  resumeUrl: optionalLink,
  resumeUrlEn: optionalLink,
  availabilityStatus: z.string().max(40).optional(),
  availabilityLabel: localized.optional(),
  seeking: localized.optional(),
  availableFrom: localized.optional(),
  about: localized.optional(),
  interests: localized.optional(),
});

const contactInfo = z.looseObject({
  email: z.union([z.literal(''), z.email()]).optional(),
  phone: z.string().max(60).optional(),
  address: localized.optional(),
  github: optionalLink,
  linkedIn: optionalLink,
  whatsapp: optionalLink,
  booking: optionalLink,
});

const blur = z
  .string()
  .max(4_000)
  .regex(/^(data:image\/(webp|jpeg|png);base64,[A-Za-z0-9+/=]+)?$/, 'Aperçu d’image invalide.');
const image = z.looseObject({ url: link, blur: blur.optional(), alt: localized.optional(), caption: localized.optional() });

const project = z.looseObject({
  id,
  projectName: z.string().trim().min(1, 'Chaque projet doit avoir un nom.').max(200),
  date: month,
  featured: z.boolean().optional(),
  archived: z.boolean().optional(),
  status: z.string().max(40).optional(),
  domain: localized.optional(),
  sector: localized.optional(),
  summary: localized.optional(),
  audience: localized.optional(),
  role: localized.optional(),
  duration: localized.optional(),
  stackWhy: localized.optional(),
  video: optionalLink,
  figures: localized.optional(),
  proof: localized.optional(),
  projectDesc: localized.optional(),
  tags: z.array(z.string().max(80)).max(60).optional(),
  code: optionalLink,
  demo: optionalLink,
  logoUrl: optionalLink,
  images: z.array(image).max(40).optional(),
  imageUrl: optionalLink,
  problem: localized.optional(),
  architecture: localized.optional(),
  solution: localized.optional(),
  difficulties: localized.optional(),
  result: localized.optional(),
  lessons: localized.optional(),
  approach: localized.optional(),
  hook: localized.optional(),
  points: localized.optional(),
  team: localized.optional(),
  assumption: localized.optional(),
  change: localized.optional(),
  timeline: localized.optional(),
  traces: z.array(image).max(20).optional(),
  constraints: localized.optional(),
  decisions: localized.optional(),
  codeNote: localized.optional(),
  snippet: optionalText,
  snippetNote: localized.optional(),
  flowTitle: localized.optional(),
  flow: localized.optional(),
});

const skill = z.looseObject({
  id,
  name: z.string().max(120),
  description: localized.optional(),
  category: z.string().max(40).optional(),
  iconUrl: optionalLink,
});

const experience = z.looseObject({
  id,
  company: z.string().max(200),
  logoUrl: optionalLink,
  jobtitle: localized.optional(),
  startYear: month,
  endYear: month,
  context: localized.optional(),
  role: localized.optional(),
  responsibilities: localized.optional(),
  technologies: z.array(z.string().max(80)).max(60).optional(),
  results: localized.optional(),
});

const education = z.looseObject({
  id,
  diploma: localized.optional(),
  institution: localized.optional(),
  logoUrl: optionalLink,
  field: localized.optional(),
  level: localized.optional(),
  specialization: localized.optional(),
  thesis: localized.optional(),
  startYear: month,
  endYear: month,
});

const language = z.looseObject({ id, name: localized.optional(), level: z.string().max(40).optional() });
const testimonial = z.looseObject({ id, quote: localized.optional(), name: optionalText, role: localized.optional() });
const certification = z.looseObject({ id, name: localized.optional(), issuer: optionalText, date: month, url: optionalLink });
const usesItem = z.looseObject({ id, name: optionalText, category: localized.optional(), description: localized.optional() });
const anyEntry = z.looseObject({ id });

const list = <T extends z.ZodType>(entry: T) => z.array(entry).max(200);

export const SECTION_SCHEMAS: Record<SectionKey, z.ZodType> = {
  header,
  about: z.looseObject({}),
  contactInfo,
  skills: list(skill),
  experiences: list(experience),
  education: list(education),
  projects: list(project),
  services: list(anyEntry),
  achievements: list(anyEntry),
  siteCopy: z.looseObject({}),
  languages: list(language),
  certifications: list(certification),
  theme: z.looseObject({}),
  testimonials: list(testimonial),
  uses: list(usesItem),
};

/** Checks a section before it is saved; returns the first problem in plain French. */
export function validateSection(section: SectionKey, data: unknown): { ok: true; data: unknown } | { ok: false; error: string } {
  const result = SECTION_SCHEMAS[section].safeParse(data);
  if (result.success) return { ok: true, data: result.data };
  const issue = result.error.issues[0];
  const where = issue.path.length ? ` (${issue.path.join(' › ')})` : '';
  return { ok: false, error: `${issue.message}${where}` };
}
