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

export async function fetchAllContent(): Promise<Record<string, unknown>> {
  const json = await call<{ data: Record<string, unknown> }>('/api/content', undefined, 'Impossible de charger le contenu.');
  return json.data;
}

/** Publishes a section, or keeps it as a draft for the preview only. */
export async function saveSection(section: string, data: unknown, { draft = false } = {}): Promise<void> {
  await call(`/api/content/${section}${draft ? '?draft=1' : ''}`, jsonInit('PUT', { data }), 'Échec de la sauvegarde.');
}

/** Saves a draft, then opens the page it changes in Draft Mode, in a new tab. */
export async function previewSection(section: string, data: unknown, path: string): Promise<void> {
  const tab = window.open('', '_blank');
  try {
    await saveSection(section, data, { draft: true });
    const url = `/api/preview?path=${encodeURIComponent(path)}`;
    if (tab) tab.location.href = url;
    else window.open(url, '_blank', 'noopener');
  } catch (error) {
    tab?.close();
    throw error;
  }
}

export interface HistoryEntry {
  id: number;
  savedAt: string;
}

export async function fetchHistory(section: string): Promise<HistoryEntry[]> {
  const json = await call<{ history: HistoryEntry[] }>(`/api/content/${section}/history`, undefined, 'Historique indisponible.');
  return json.history;
}

export async function restoreVersion(section: string, id: number): Promise<unknown> {
  const json = await call<{ data: unknown }>(`/api/content/${section}/history`, jsonInit('POST', { id }), 'Restauration impossible.');
  return json.data;
}

export async function fetchVisitCount(): Promise<number | null> {
  const res = await fetch('/api/visit');
  const json = await parseJson<{ visitCount?: number }>(res);
  return res.ok && typeof json?.visitCount === 'number' ? json.visitCount : null;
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
