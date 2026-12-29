// Calls from the admin to the site's API, with errors turned into French messages.

interface ApiError {
  error?: string;
}

async function parseJson<T>(res: Response): Promise<(T & ApiError) | null> {
  try {
    return (await res.json()) as T & ApiError;
  } catch {
    return null;
  }
}

async function call<T>(url: string, init: RequestInit | undefined, fallbackError: string): Promise<T> {
  const res = await fetch(url, init);
  const json = await parseJson<T>(res);
  if (!res.ok) throw new Error(json?.error || fallbackError);
  return json as T;
}

const jsonInit = (method: string, body: unknown): RequestInit => ({
  method,
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(body),
});

export async function checkAuth(): Promise<{ authenticated: boolean; twoFactor: boolean }> {
  const res = await fetch('/api/auth/me');
  const json = await parseJson<{ authenticated?: boolean; twoFactor?: boolean }>(res);
  return { authenticated: Boolean(json?.authenticated), twoFactor: Boolean(json?.twoFactor) };
}

export async function login(password: string, code?: string): Promise<void> {
  await call('/api/auth/login', jsonInit('POST', { password, code }), 'Échec de connexion.');
}

export async function changePassword(currentPassword: string, newPassword: string): Promise<void> {
  await call('/api/auth/password', jsonInit('POST', { currentPassword, newPassword }), 'Échec du changement de mot de passe.');
}

export async function logout(): Promise<void> {
  await fetch('/api/auth/logout', { method: 'POST' });
}

export async function logoutEverywhere(): Promise<void> {
  await call('/api/auth/logout-all', { method: 'POST' }, 'Déconnexion impossible.');
}

export interface AllContent {
  data: Record<string, unknown>;
  /** Version of each section, sent back on save to notice another tab's changes. */
  versions: Record<string, string>;
}

export async function fetchAllContent(): Promise<AllContent> {
  const json = await call<Partial<AllContent>>('/api/content', undefined, 'Impossible de charger le contenu.');
  return { data: json.data || {}, versions: json.versions || {} };
}

/** Publishes a section and returns its new version. */
export async function saveSection(section: string, data: unknown, base: string): Promise<string> {
  const json = await call<{ version: string }>(`/api/content/${section}`, jsonInit('PUT', { data, base }), 'Échec de la sauvegarde.');
  return json.version;
}

export type PreviewSize = 'desktop' | 'mobile';

/** An opened preview: its address, and whether the browser let the new tab open. */
export interface ShownPreview {
  url: string;
  opened: boolean;
}

/** Saves a draft, then opens the page it changes in Draft Mode, full size or as on a phone. */
export async function previewSection(section: string, data: unknown, path: string, size: PreviewSize = 'desktop'): Promise<ShownPreview> {
  await call(`/api/content/${section}?draft=1`, jsonInit('PUT', { data }), 'Échec de l’aperçu.');
  // Opened at its real address once the draft is saved: a blank tab filled in
  // afterwards stayed blank in some browsers. A refused tab gets a link instead.
  const url = `${window.location.origin}/api/preview?path=${encodeURIComponent(path)}`;
  const tab = size === 'mobile' ? window.open(url, 'apercu-mobile', 'popup,width=390,height=844') : window.open(url, '_blank');
  return { url, opened: Boolean(tab) };
}

export interface HistoryEntry {
  id: number;
  savedAt: string;
}

export async function fetchHistory(section: string): Promise<HistoryEntry[]> {
  const json = await call<{ history: HistoryEntry[] }>(`/api/content/${section}/history`, undefined, 'Historique indisponible.');
  return json.history;
}

export async function fetchVersion(section: string, id: number): Promise<unknown> {
  const json = await call<{ data: unknown }>(`/api/content/${section}/history?id=${id}`, undefined, 'Version introuvable.');
  return json.data;
}

export async function restoreVersion(section: string, id: number): Promise<{ data: unknown; version: string }> {
  return call(`/api/content/${section}/history`, jsonInit('POST', { id }), 'Restauration impossible.');
}

export interface Counts {
  visitCount: number;
  cvCount: number;
  /** Visits by origin (lib/sources), only the ones seen at least once. */
  sources: Record<string, number>;
  /** Visits and CV downloads per day, keyed YYYY-MM-DD (UTC), only days with at least one. */
  days: Record<string, number>;
  cvDays: Record<string, number>;
  /** Project pages opened, by slug, since the count began. */
  projects: Record<string, number>;
}

export async function fetchCounts(): Promise<Counts | null> {
  const res = await fetch('/api/visit');
  const json = await parseJson<Counts>(res);
  return res.ok && typeof json?.visitCount === 'number'
    ? {
        visitCount: json.visitCount,
        cvCount: json.cvCount || 0,
        sources: json.sources || {},
        days: json.days || {},
        cvDays: json.cvDays || {},
        projects: json.projects || {},
      }
    : null;
}

export interface Message {
  id: number;
  name: string;
  email: string;
  phone: string;
  topic: string;
  message: string;
  lang: string;
  mailed: boolean;
  read: boolean;
  replied: boolean;
  at: string;
}

export async function fetchMessages(): Promise<Message[]> {
  return (await call<{ messages: Message[] }>('/api/messages', undefined, 'Messages indisponibles.')).messages;
}

export async function markRead(id: number, read: boolean): Promise<void> {
  await call('/api/messages', jsonInit('PATCH', { id, read }), 'Modification impossible.');
}

export async function markReplied(id: number, replied: boolean): Promise<void> {
  await call('/api/messages', jsonInit('PATCH', { id, replied }), 'Modification impossible.');
}

export async function removeMessage(id: number): Promise<void> {
  await call(`/api/messages?id=${id}`, { method: 'DELETE' }, 'Suppression impossible.');
}

export interface StoredFile {
  url: string;
  name: string;
  size: number;
  at: string;
  used: boolean;
}

export async function fetchFiles(): Promise<StoredFile[]> {
  return (await call<{ files: StoredFile[] }>('/api/upload', undefined, 'Fichiers indisponibles.')).files;
}

export async function removeFile(url: string): Promise<void> {
  await call(`/api/upload?url=${encodeURIComponent(url)}`, { method: 'DELETE' }, 'Suppression impossible.');
}

export interface JournalEntry {
  id: number;
  event: string;
  detail: string;
  at: string;
}

export async function fetchJournal(): Promise<JournalEntry[]> {
  return (await call<{ journal: JournalEntry[] }>('/api/journal', undefined, 'Journal indisponible.')).journal;
}

export interface LinkResult {
  url: string;
  ok: boolean;
  detail: string;
}

export async function checkLinks(urls: string[]): Promise<LinkResult[]> {
  return (await call<{ links: LinkResult[] }>('/api/links', jsonInit('POST', { urls }), 'Vérification impossible.')).links;
}

export async function uploadFile(file: File): Promise<string> {
  const json = await call<{ url: string }>(
    '/api/upload',
    {
      method: 'POST',
      headers: { 'x-filename': encodeURIComponent(file.name), 'Content-Type': file.type || 'application/octet-stream' },
      body: file,
    },
    "Échec de l'envoi du fichier.",
  );
  return json.url;
}

export interface ProjectDraft {
  entry: Record<string, unknown>;
  /** The fields written from the links, to check before publishing. */
  review: string[];
  /** What could not be found. */
  notes: string[];
}

/** Reads the repositories and the site, and lets Gemini write a project sheet (nothing is saved). */
export async function draftProject(body: { repos: string[]; site: string; context: string }, signal?: AbortSignal): Promise<ProjectDraft> {
  return call<ProjectDraft>('/api/project-draft', { ...jsonInit('POST', body), signal }, 'La préparation a échoué.');
}
