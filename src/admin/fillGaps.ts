import type { Entry } from './types';

// The owner's own choices: what the links tell never touches them.
const KEPT = new Set(['id', 'projectName', 'featured', 'archived']);

/** True for a field nobody has written in yet. */
export function isBlank(value: unknown): boolean {
  if (value === undefined || value === null) return true;
  if (typeof value === 'string') return value.trim() === '';
  if (Array.isArray(value)) return value.length === 0;
  if (typeof value === 'object') return Object.values(value as Record<string, unknown>).every(isBlank);
  return false;
}

/** Fields that stand for one another: when one is filled, the other is left alone. */
function covered(entry: Entry, key: string): boolean {
  // A link to the code, or a word on why it stays private: one or the other.
  if (key === 'codeNote') return !isBlank(entry.code);
  if (key === 'code') return !isBlank(entry.codeNote);
  // An older sheet keeps its picture in imageUrl: the site's share image would replace it.
  if (key === 'images') return !isBlank(entry.imageUrl);
  return false;
}

/**
 * An existing sheet with only its empty fields filled from what the links
 * told, and the names of those fields, for the owner to check one by one.
 */
export function fillGaps(entry: Entry, found: Entry): { entry: Entry; filled: string[] } {
  const next: Entry = { ...entry };
  const filled: string[] = [];
  for (const [key, value] of Object.entries(found)) {
    if (KEPT.has(key) || isBlank(value) || !isBlank(entry[key]) || covered(entry, key)) continue;
    next[key] = value;
    filled.push(key);
  }
  return { entry: next, filled };
}
