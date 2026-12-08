import { put } from '@vercel/blob';
import { requireAuth } from '@/server/auth';
import { jsonError } from '@/server/http';

const MAX_SIZE_BYTES = 8 * 1024 * 1024; // 8 MB

// Only what the admin needs: pictures, icons and the CV. HTML and everything
// else are refused. SVG stays allowed for skill icons: Blob serves files from
// its own domain, so a script inside one cannot reach this site's session.
const ALLOWED_TYPES: Record<string, string> = {
  'image/svg+xml': 'svg',
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/avif': 'avif',
  'image/gif': 'gif',
  'application/pdf': 'pdf',
};

// "Mon CV (v2).PDF" -> "mon-cv-v2.pdf", with the extension the type implies.
function safeFilename(raw: string | null, extension: string): string {
  let name = '';
  try {
    name = decodeURIComponent(raw || '');
  } catch {
    name = raw || '';
  }
  const base = name
    .replace(/\.[^.]*$/, '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
  return `${base || 'fichier'}.${extension}`;
}

// Counts the bytes as they arrive: Content-Length can be absent or false.
async function readLimited(request: Request, limit: number): Promise<Buffer | null> {
  if (!request.body) return Buffer.alloc(0);
  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > limit) {
      await reader.cancel();
      return null;
    }
    chunks.push(value);
  }
  return Buffer.concat(chunks);
}

export async function POST(request: Request) {
  const denied = await requireAuth(request);
  if (denied) return denied;

  const contentType = (request.headers.get('content-type') || '').split(';')[0].trim().toLowerCase();
  const extension = ALLOWED_TYPES[contentType];
  if (!extension) return jsonError(415, 'Type de fichier refusé (JPEG, PNG, WebP, AVIF, GIF, SVG ou PDF).');
  if (Number(request.headers.get('content-length') || 0) > MAX_SIZE_BYTES) return jsonError(413, 'Fichier trop volumineux (8 Mo max).');

  try {
    const body = await readLimited(request, MAX_SIZE_BYTES);
    if (!body) return jsonError(413, 'Fichier trop volumineux (8 Mo max).');
    const blob = await put(safeFilename(request.headers.get('x-filename'), extension), body, {
      access: 'public',
      addRandomSuffix: true,
      contentType,
    });
    return Response.json({ url: blob.url });
  } catch {
    return jsonError(500, "Échec de l'upload.");
  }
}
