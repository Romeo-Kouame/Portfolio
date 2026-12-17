// Work in progress, kept in this browser until it is published or thrown away.

export interface LocalDraft<T> {
  at: string;
  value: T;
}

const key = (section: string) => `admin-draft:${section}`;

export function readLocalDraft<T>(section: string): LocalDraft<T> | null {
  try {
    const saved = JSON.parse(localStorage.getItem(key(section)) || 'null') as LocalDraft<T> | null;
    return saved && typeof saved === 'object' && saved.value ? saved : null;
  } catch {
    return null;
  }
}

export function writeLocalDraft(section: string, value: unknown): void {
  try {
    localStorage.setItem(key(section), JSON.stringify({ at: new Date().toISOString(), value }));
  } catch {
    // Full or blocked storage: the warning before leaving still protects the work.
  }
}

export function dropLocalDraft(section: string): void {
  try {
    localStorage.removeItem(key(section));
  } catch {
    // nothing was kept
  }
}
