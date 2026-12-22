// A project sheet drafted from links: the parts that need no network, kept
// apart from projectDraft.ts so they can be tested.

import type { Bilingual, Entry } from '@/admin/types';

export interface RepoRef {
  owner: string;
  repo: string;
}

/** "https://github.com/a/b", "github.com/a/b.git", "git@github.com:a/b" or "a/b"; null for anything else. */
export function parseRepo(raw: string): RepoRef | null {
  const text = raw
    .trim()
    .replace(/^git@github\.com:/i, '')
    .replace(/^(https?:\/\/)?(www\.)?github\.com\//i, '');
  const match = /^([A-Za-z0-9-]{1,39})\/([A-Za-z0-9._-]{1,100}?)(?:\.git)?(?:[/?#].*)?$/.exec(text);
  if (!match || match[2] === '.' || match[2] === '..') return null;
  return { owner: match[1], repo: match[2] };
}

// Folders of tools, builds and copies: nothing in them says what the project is.
const IGNORED =
  /(^|\/)(node_modules|vendor|dist|build|out|\.next|\.expo|\.git|coverage|__pycache__|\.venv|venv|Pods|\.gradle|target|bin|obj|public\/build|storage|\.idea|\.vscode)\//;

const MANIFESTS = new Set([
  'package.json',
  'requirements.txt',
  'pyproject.toml',
  'Pipfile',
  'composer.json',
  'Gemfile',
  'go.mod',
  'Cargo.toml',
  'pubspec.yaml',
  'pom.xml',
  'build.gradle',
  'build.gradle.kts',
  'app.json',
  'docker-compose.yml',
  'docker-compose.yaml',
  'vercel.json',
  'netlify.toml',
  'render.yaml',
  'Dockerfile',
]);

// Files about everything but the project itself.
const NOT_ABOUT = /^(readme|changelog|license|licence|contributing|code_of_conduct|security|agents|claude)\b/i;

const depth = (path: string) => path.split('/').length - 1;
const base = (path: string) => path.slice(path.lastIndexOf('/') + 1);

export const kept = (paths: string[]) => paths.filter((path) => !IGNORED.test(path));

/** The files worth reading besides the README: the manifests near the top, then a few written documents. */
export function pickFiles(paths: string[]): string[] {
  const files = kept(paths).sort((a, b) => depth(a) - depth(b) || a.localeCompare(b));
  const manifests = files.filter((path) => MANIFESTS.has(base(path)) && depth(path) <= 2).slice(0, 8);
  const docs = files
    .filter((path) => /\.md$/i.test(path) && !NOT_ABOUT.test(base(path)) && (depth(path) === 0 || (/^docs?\//i.test(path) && depth(path) === 1)))
    .slice(0, 4);
  return [...manifests, ...docs];
}

const TEST_FILE = /(^|\/)(tests?|__tests__|spec|e2e)\/|\.(test|spec)\.[a-z]+$|(^|\/)test_[^/]+\.py$|_test\.(go|dart)$/i;

export const countTests = (paths: string[]) => kept(paths).filter((path) => TEST_FILE.test(path) && !/\/(fixtures?|snapshots?)\//i.test(path)).length;

/** The shape of the repository in a few lines: each folder (three levels at most) with its number of files. */
export function structure(paths: string[], max = 90): string {
  const files = kept(paths);
  const folders = new Map<string, number>();
  const roots: string[] = [];
  for (const path of files) {
    const parts = path.split('/');
    if (parts.length === 1) roots.push(path);
    for (let level = 1; level < parts.length && level <= 3; level += 1) {
      const folder = `${parts.slice(0, level).join('/')}/`;
      folders.set(folder, (folders.get(folder) || 0) + 1);
    }
  }
  const lines = [...folders].sort(([a], [b]) => a.localeCompare(b)).map(([folder, count]) => `${folder} (${count})`);
  return [...roots.slice(0, 30), ...lines.slice(0, max)].join('\n');
}

const ENTITIES: Record<string, string> = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  nbsp: ' ',
  rsquo: '’',
  lsquo: '‘',
  laquo: '«',
  raquo: '»',
  hellip: '…',
};

export function decodeEntities(text: string): string {
  return text.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (whole, code: string) => {
    if (code[0] === '#') {
      const value = code[1].toLowerCase() === 'x' ? parseInt(code.slice(2), 16) : parseInt(code.slice(1), 10);
      return Number.isFinite(value) && value > 0 && value < 0x110000 ? String.fromCodePoint(value) : whole;
    }
    return ENTITIES[code.toLowerCase()] ?? whole;
  });
}

export interface SiteFacts {
  url: string;
  title: string;
  description: string;
  /** The picture the site gives for sharing, as an absolute address. */
  image: string;
  lang: string;
  text: string;
}

function attributes(tag: string): Record<string, string> {
  const found: Record<string, string> = {};
  for (const match of tag.matchAll(/([a-zA-Z:-]+)\s*=\s*("([^"]*)"|'([^']*)'|([^\s>]+))/g)) {
    found[match[1].toLowerCase()] = decodeEntities(match[3] ?? match[4] ?? match[5] ?? '');
  }
  return found;
}

/** What a page says about itself: title, description, share picture, language and its visible text. */
export function readHtml(html: string, url: string, maxText = 12_000): SiteFacts {
  const meta: Record<string, string> = {};
  for (const tag of html.match(/<meta\b[^>]*>/gi) || []) {
    const attrs = attributes(tag);
    const name = (attrs.property || attrs.name || '').toLowerCase();
    if (name && attrs.content && !(name in meta)) meta[name] = attrs.content.trim();
  }
  const title = decodeEntities(/<title[^>]*>([\s\S]*?)<\/title>/i.exec(html)?.[1] || '').trim();
  const lang = attributes(/<html\b[^>]*>/i.exec(html)?.[0] || '').lang || '';
  let image = meta['og:image'] || meta['twitter:image'] || '';
  try {
    image = image ? new URL(image, url).href : '';
  } catch {
    image = '';
  }
  const text = decodeEntities(
    html
      .replace(/<!--[\s\S]*?-->/g, ' ')
      .replace(/<head\b[\s\S]*?<\/head>/i, ' ')
      .replace(/<(script|style|noscript|svg|template|iframe)\b[\s\S]*?<\/\1>/gi, ' ')
      .replace(/<\/?(p|div|section|article|header|footer|main|nav|li|ul|ol|h[1-6]|br|tr|td|th|dt|dd|blockquote|figcaption)\b[^>]*>/gi, '\n')
      .replace(/<[^>]+>/g, ' '),
  )
    .replace(/[ \t\u00a0]+/g, ' ')
    .replace(/\s*\n\s*/g, '\n')
    .replace(/\n{2,}/g, '\n')
    .trim()
    .slice(0, maxText);
  return {
    url,
    title: meta['og:title'] || title,
    description: meta['og:description'] || meta.description || meta['twitter:description'] || '',
    image,
    lang,
    text,
  };
}

/** "2026-12-22T10:00:00Z" -> "2026-12". */
export const monthOf = (iso: string) => /^\d{4}-\d{2}/.exec(iso)?.[0] ?? '';

// What Gemini sends back, field by field (see SCHEMA in projectDraft.ts).
export const BILINGUAL_KEYS = [
  'summary',
  'audience',
  'sector',
  'domain',
  'role',
  'duration',
  'problem',
  'solution',
  'stackWhy',
  'architecture',
  'difficulties',
  'result',
  'flowTitle',
  'flow',
  'projectDesc',
] as const;

export const STATUSES = ['', 'delivered', 'in-progress', 'prototype', 'concept'] as const;

export type AiDraft = { projectName?: unknown; status?: unknown; tags?: unknown; missing?: unknown } & Partial<
  Record<(typeof BILINGUAL_KEYS)[number], unknown>
>;

/** The facts that are read, not written: dates, links, and whether the code can be shown. */
export interface KnownFacts {
  /** The site or app address the owner gave. */
  site: string;
  repos: { url: string; name: string; private: boolean; homepage: string; lastCommit: string }[];
}

const MULTILINE = new Set(['stackWhy', 'flow']);

/** Plain text, as the admin fields hold it: no Markdown, French apostrophes in French. */
export function cleanText(value: unknown, { multiline = false, french = false } = {}): string {
  if (typeof value !== 'string') return '';
  let text = value
    .replace(/\r/g, '')
    .replace(/\*\*|__|`/g, '')
    .replace(/^\s*(?:[-*•]|\d+[.)])\s+/gm, '')
    .replace(/[ \t]+/g, ' ');
  text = multiline ? text.replace(/\s*\n\s*/g, '\n').replace(/\n{2,}/g, '\n') : text.replace(/\s*\n\s*/g, ' ');
  if (french) text = text.replace(/(?<=\p{L})'(?=\p{L})/gu, '’');
  return text.trim().slice(0, 6000);
}

/**
 * The entry the admin opens: what Gemini wrote where it could, the read facts
 * everywhere else. `review` lists the fields to look at before publishing.
 */
export function toEntry(ai: AiDraft, known: KnownFacts): { entry: Entry; review: string[]; missing: string[] } {
  const entry: Entry = {};
  const review: string[] = [];
  const set = (key: string, value: unknown) => {
    entry[key] = value;
    review.push(key);
  };

  const name = cleanText(ai.projectName).slice(0, 200) || known.repos[0]?.name || '';
  if (name) set('projectName', name);

  for (const key of BILINGUAL_KEYS) {
    const value = (ai[key] || {}) as { fr?: unknown; en?: unknown };
    const multiline = MULTILINE.has(key);
    const pair: Bilingual = { fr: cleanText(value.fr, { multiline, french: true }), en: cleanText(value.en, { multiline }) };
    if (pair.fr || pair.en) set(key, pair);
  }
  // A diagram needs its title and its steps, or nothing.
  if (!entry.flow || !entry.flowTitle) {
    delete entry.flow;
    delete entry.flowTitle;
  }

  const tags = Array.isArray(ai.tags) ? ai.tags.map((tag) => cleanText(tag).slice(0, 40)).filter(Boolean) : [];
  const unique = tags.filter((tag, index) => tags.findIndex((other) => other.toLowerCase() === tag.toLowerCase()) === index).slice(0, 12);
  if (unique.length) set('tags', unique);

  const status = STATUSES.find((value) => value === ai.status);
  if (status) set('status', status);

  const last =
    known.repos
      .map((repo) => repo.lastCommit)
      .sort()
      .pop() || '';
  if (monthOf(last)) set('date', monthOf(last));

  const demo = known.site || known.repos.find((repo) => repo.homepage)?.homepage || '';
  if (demo) set('demo', demo);
  const open = known.repos.filter((repo) => !repo.private);
  if (known.repos.length === 1 && open.length === 1) set('code', open[0].url);
  else if (known.repos.length > 0 && open.length === 0) set('codeNote', { fr: 'Le code reste privé.', en: 'The code stays private.' });

  entry.featured = false;
  const missing = Array.isArray(ai.missing)
    ? ai.missing
        .map((note) => cleanText(note, { french: true }))
        .filter(Boolean)
        .slice(0, 12)
    : [];
  return { entry, review: review.filter((key) => key in entry), missing };
}
