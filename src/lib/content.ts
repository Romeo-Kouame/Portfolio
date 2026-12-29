import 'server-only';
import { unstable_cache } from 'next/cache';
import { draftMode } from 'next/headers';
import {
  certificationsData,
  contactInfoData,
  educationData,
  experienceData,
  headerData,
  languagesData,
  projectsData,
  skillsData,
  usesData,
} from '@/data/defaults';
import { connectionString, getAllSections } from '@/server/db';
import { CONTENT_TAG } from '@/server/sections';
import { whatsappUrl } from './contact';
import { domainOf } from './domains';
import { slugify } from './format';
import { plainProject, type PlainProject } from './plain';
import { normalizeTags } from './tech';
import type { ContactInfo, Header, Project, SiteContent } from './types';

const MAX_FEATURED = 4;

export interface SluggedProject extends Project, PlainProject {
  slug: string;
}

export interface Content extends Omit<SiteContent, 'projects'> {
  projects: SluggedProject[];
  featured: SluggedProject[];
  others: SluggedProject[];
  /** Kept online, listed apart. */
  archived: SluggedProject[];
  /** True while the owner previews unsaved drafts from /admin. */
  preview: boolean;
  /** When each section was last saved. */
  savedAt: Record<string, string>;
}

// Files bundled by the former Vite build ("/assets/resume-1a2b.pdf") no
// longer exist; a saved value pointing at one falls back to the default.
function liveUrl(url: string | undefined, fallback: string | undefined): string | undefined {
  if (!url) return fallback;
  return /^\/(assets|static)\//.test(url) ? fallback : url;
}

function asList<T>(value: unknown, fallback: T[]): T[] {
  return Array.isArray(value) ? (value as T[]) : fallback;
}

function withSlugs(list: Project[]): SluggedProject[] {
  const used = new Set<string>();
  return list
    .filter((project) => project && typeof project.projectName === 'string' && project.projectName.trim())
    .map((project) => {
      let slug = slugify(project.projectName) || `projet-${project.id}`;
      if (used.has(slug)) slug = `${slug}-${project.id}`;
      used.add(slug);
      return { ...project, tags: normalizeTags(project.tags), slug };
    });
}

const loadSections = unstable_cache(
  async () => {
    if (!connectionString()) return { sections: {}, versions: {}, updatedAt: null };
    try {
      return await getAllSections();
    } catch (error) {
      // The site never breaks when the database is unreachable: it shows the defaults.
      console.error('Content database unreachable, using defaults.', error);
      return { sections: {}, versions: {}, updatedAt: null };
    }
  },
  ['site-content'],
  { tags: [CONTENT_TAG], revalidate: 3600 },
);

// Draft Mode is only readable inside a request; at build time it is off.
async function isPreview(): Promise<boolean> {
  try {
    return (await draftMode()).isEnabled;
  } catch {
    return false;
  }
}

/** Everything the public pages render: saved content merged over the defaults. */
export async function getContent(): Promise<Content> {
  const preview = await isPreview();
  const loaded = await loadSections();
  const sections: Record<string, unknown> = { ...loaded.sections };
  const { updatedAt } = loaded;
  if (preview) {
    // Draft Mode bypasses the cache, so drafts saved a moment ago show here.
    for (const key of Object.keys(sections)) {
      if (key.startsWith('draft:')) sections[key.slice(6)] = sections[key];
    }
  }

  const savedHeader = (sections.header as Partial<Header> | undefined) || {};
  const header: Header = {
    ...headerData,
    ...savedHeader,
    name: savedHeader.name || headerData.name,
    photoUrl: liveUrl(savedHeader.photoUrl, headerData.photoUrl),
    resumeUrl: liveUrl(savedHeader.resumeUrl, headerData.resumeUrl),
    resumeUrlEn: liveUrl(savedHeader.resumeUrlEn, headerData.resumeUrlEn),
  };

  const savedContact: ContactInfo = { ...contactInfoData, ...((sections.contactInfo as ContactInfo | undefined) || {}) };
  const contact: ContactInfo = { ...savedContact, whatsapp: whatsappUrl(savedContact) };

  const all = withSlugs(asList<Project>(sections.projects, projectsData)).map((project) => ({
    ...plainProject(project),
    sector: domainOf(project),
    logoUrl: liveUrl(project.logoUrl, undefined),
  }));
  const archived = all.filter((project) => project.archived);
  const projects = all.filter((project) => !project.archived);
  const flagged = projects.filter((project) => project.featured);
  const featured = (flagged.length > 0 ? flagged : projects).slice(0, MAX_FEATURED);
  const featuredIds = new Set(featured.map((project) => project.id));
  const others = projects.filter((project) => !featuredIds.has(project.id));

  return {
    header,
    contact,
    skills: asList(sections.skills, skillsData),
    experiences: asList(sections.experiences, experienceData),
    education: asList(sections.education, educationData),
    languages: asList(sections.languages, languagesData),
    // Quotes only from real people, entered in the admin; none are bundled.
    testimonials: asList(sections.testimonials, []),
    certifications: asList(sections.certifications, certificationsData),
    uses: asList(sections.uses, usesData),
    // Archived projects keep their page, reachable from the archive list.
    projects: [...featured, ...others, ...archived],
    featured,
    others,
    archived,
    preview,
    savedAt: loaded.versions,
    updatedAt,
  };
}

/** The CV in the visitor's language, when one exists. */
export function resumeFor(content: Content, lang: 'fr' | 'en'): string | undefined {
  return (lang === 'en' && content.header.resumeUrlEn) || content.header.resumeUrl;
}

/** The project the home page prints first: the first featured one with figures. */
export function leadProject(content: Content): SluggedProject | undefined {
  return content.featured.find((project) => project.figures) || content.featured[0];
}
