import { domainOf } from './domains';
import { slugify } from './format';
import type { Localized } from './types';

// Reads FICHE-PROJET.md, the sheet written inside each project while it is
// being built (see public/modele-fiche-projet.md), into an entry of /admin.

type Pair = { fr: string; en: string };
type SheetEntry = Record<string, unknown> & { projectName: string };

export interface ProjectSheet {
  entry: SheetEntry;
  /** The fields the sheet fills, to look at before publishing. */
  review: string[];
  /** What is left to complete, and what could not be read. */
  notes: string[];
}

const normalize = (text: string) =>
  text
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();

/** « - Clé : valeur », at the top of each language. */
const FACTS: Record<string, string> = {
  'ce que ca fait': 'summary',
  'what it does': 'summary',
  description: 'projectDesc',
  domaine: 'sector',
  'pour qui': 'audience',
  'who for': 'audience',
  'le probleme en une phrase': 'hook',
  'the problem in one sentence': 'hook',
  'mon role': 'role',
  'my role': 'role',
  'l equipe': 'team',
  'the team': 'team',
  technologies: 'tags',
  duree: 'duration',
  duration: 'duration',
  date: 'date',
  statut: 'status',
  site: 'demo',
  video: 'video',
  code: 'code',
  'pourquoi le code n est pas public': 'codeNote',
  'why the code is private': 'codeNote',
};

/** « ## Titre », the same words as on the site. */
const SECTIONS: Record<string, string> = {
  'en trois points': 'points',
  'in three points': 'points',
  'le probleme': 'problem',
  'the problem': 'problem',
  'ma demarche': 'approach',
  'my approach': 'approach',
  'la solution': 'solution',
  'the solution': 'solution',
  'le resultat': 'result',
  'the result': 'result',
  'avant et apres': 'change',
  'before and after': 'change',
  'ce que je croyais au depart': 'assumption',
  'what i believed at first': 'assumption',
  'date par date': 'timeline',
  'date by date': 'timeline',
  contraintes: 'constraints',
  constraints: 'constraints',
  decisions: 'decisions',
  'la stack et pourquoi': 'stackWhy',
  'the stack and why': 'stackWhy',
  schema: 'flow',
  diagram: 'flow',
  'l architecture': 'architecture',
  'the architecture': 'architecture',
  'les difficultes': 'difficulties',
  'the challenges': 'difficulties',
  'ce que je ferais autrement': 'lessons',
  'what i would do differently': 'lessons',
};

const STATUSES: Record<string, string> = { livre: 'delivered', 'en cours': 'in-progress', prototype: 'prototype', concept: 'concept' };
// One idea per line on the site; everything else is prose.
const BY_LINE = new Set(['points', 'approach', 'decisions', 'stackWhy', 'flow', 'change', 'timeline']);
const LINKS = new Set(['demo', 'video', 'code']);
const TO_FILL = /\[\s*(à compléter|to complete)/i;
const BULLET = /^\s*(?:[-*•]|\d+[.)])\s+/;

/** The fields hold plain text: no Markdown, and French apostrophes in French. */
function plain(text: string, lang: keyof Pair): string {
  const clean = text
    .replace(/\*\*|`/g, '')
    .replace(/[ \t]+/g, ' ')
    .trim();
  return lang === 'fr' ? clean.replace(/(\p{L})'(?=\p{L})/gu, '$1’') : clean;
}

/** Lines wrapped by an editor are put back together; bullets and paragraphs stay apart. */
function readBody(lines: string[], byLine: boolean): string {
  const bulleted = lines.some((line) => BULLET.test(line));
  const out: string[] = [];
  let open = false;
  for (const line of lines) {
    const words = line.trim();
    if (!words) {
      if (!byLine && out.length > 0 && out[out.length - 1] !== '') out.push('');
      open = false;
    } else if (BULLET.test(line)) {
      out.push((byLine ? '' : '• ') + words.replace(BULLET, ''));
      open = true;
    } else if (open && (!byLine || bulleted)) {
      out[out.length - 1] += ` ${words}`;
    } else {
      out.push(words);
      open = true;
    }
  }
  return out.join('\n').trim();
}

export function parseProjectSheet(source: string): ProjectSheet {
  const lines = source
    .replace(/^\uFEFF/, '')
    .replace(/\r\n?/g, '\n')
    .replace(/<!--[\s\S]*?-->/g, '')
    .split('\n');

  const fields: Record<string, unknown> = {};
  const toFill: string[] = [];
  const unread: string[] = [];
  const bodies: { key: string; label: string; lang: keyof Pair; lines: string[] }[] = [];
  let projectName = '';
  let lang: keyof Pair = 'fr';
  let body: string[] | null = null; // null: the « - Clé : valeur » lines

  const named = (label: string, at: keyof Pair) => (at === 'en' ? `${label} (anglais)` : label);
  const setText = (key: string, at: keyof Pair, value: string) => {
    fields[key] = { fr: '', en: '', ...(fields[key] as Pair | undefined), [at]: value };
  };

  const readFact = (line: string) => {
    const match = /^\s*[-*]\s+([^:]{2,45}?)\s*:\s*(.*)$/.exec(line.replace(/\*\*/g, ''));
    if (!match) return;
    const [, label] = match;
    const value = match[2].trim();
    const key = FACTS[normalize(label)];
    if (!key) unread.push(`Ligne « ${label} » non reconnue, ignorée.`);
    else if (TO_FILL.test(value)) toFill.push(named(label, lang));
    else if (!value) return;
    else if (key === 'tags') {
      fields.tags = value
        .split(',')
        .map((tag) => tag.trim())
        .filter(Boolean);
    } else if (key === 'status') {
      const status = STATUSES[normalize(value)];
      if (status) fields.status = status;
      else unread.push(`Statut « ${value} » inconnu : Livré, En cours, Prototype ou Concept.`);
    } else if (key === 'date') {
      if (/^\d{4}-(0[1-9]|1[0-2])$/.test(value)) fields.date = value;
      else unread.push(`Date « ${value} » illisible : écris-la comme 2026-12.`);
    } else if (LINKS.has(key)) {
      if (/^https?:\/\/\S+$/i.test(value)) fields[key] = value;
      else unread.push(`Lien « ${label} » ignoré : il doit commencer par https://.`);
    } else if (key === 'sector') {
      // The list knows its own English words.
      const known = domainOf({ sector: value }) as Localized;
      if (typeof known === 'object') fields.sector = { ...known };
      else unread.push(`Domaine « ${value} » absent de la liste : choisis-le dans le formulaire.`);
    } else setText(key, lang, plain(value, lang));
  };

  for (const line of lines) {
    const heading = /^(#{1,2})\s+(.+?)\s*$/.exec(line);
    if (heading?.[1] === '#') {
      if (/^(english version|version anglaise)$/i.test(heading[2])) lang = 'en';
      else if (!projectName && !TO_FILL.test(heading[2])) projectName = plain(heading[2], 'fr');
      body = null;
    } else if (heading) {
      const key = SECTIONS[normalize(heading[2])];
      body = [];
      if (key) bodies.push({ key, label: heading[2], lang, lines: body });
      else unread.push(`Rubrique « ${heading[2]} » non reconnue, ignorée.`);
    } else if (body) body.push(line);
    else readFact(line);
  }

  if (!projectName) throw new Error('Nom du projet introuvable : la fiche doit commencer par « # Nom du projet ». Pars du modèle.');

  for (const { key, label, lang: at, lines: written } of bodies) {
    if (written.some((line) => TO_FILL.test(line))) toFill.push(named(label, at));
    const text = plain(
      readBody(
        written.filter((line) => !TO_FILL.test(line)),
        BY_LINE.has(key),
      ),
      at,
    );
    if (text) setText(key, at, text);
  }

  return {
    entry: { projectName, ...fields },
    review: ['projectName', ...Object.keys(fields)],
    notes: [...(toFill.length > 0 ? [`À compléter dans la fiche : ${toFill.join(', ')}.`] : []), ...unread],
  };
}

const isPair = (value: unknown): value is Pair => typeof value === 'object' && value !== null && !Array.isArray(value);

/** The project already listed under this sheet's name, if any. */
export function sameProject<T extends Record<string, unknown>>(entries: T[], sheet: ProjectSheet): T | undefined {
  const slug = slugify(sheet.entry.projectName);
  return entries.find((entry) => slugify(String(entry.projectName || '')) === slug);
}

/**
 * An existing project brought up to date: what the sheet says replaces what was
 * there, what it leaves out (pictures, order, a language) stays.
 */
export function mergeSheet<T extends Record<string, unknown>>(entry: T, sheet: ProjectSheet): { entry: T; review: string[] } {
  const next: Record<string, unknown> = { ...entry };
  const review: string[] = [];
  for (const [key, value] of Object.entries(sheet.entry)) {
    // The name as published may carry a subtitle: « Alpha — Une API ».
    if (key === 'projectName') continue;
    const before = entry[key];
    const old = typeof before === 'string' ? { fr: before, en: '' } : isPair(before) ? before : { fr: '', en: '' };
    const merged = isPair(value) ? { fr: value.fr || old.fr || '', en: value.en || old.en || '' } : value;
    if (JSON.stringify(merged) === JSON.stringify(isPair(value) ? { fr: old.fr || '', en: old.en || '' } : before)) continue;
    next[key] = merged;
    review.push(key);
  }
  return { entry: next as T, review };
}
