import { del, list, put } from '@vercel/blob';
import sharp from 'sharp';
import { requireAuth } from '@/server/auth';
import { exportContent } from '@/server/db';
import { sniffType, svgHasCode } from '@/server/fileType';
import { jsonError } from '@/server/http';
import { note } from '@/server/journal';

const MAX_SIZE_BYTES = 8 * 1024 * 1024; // 8 MB

// Photos and screenshots are made lighter on the way in: turned upright,
// at most 2400 px a side, saved as WebP, and stripped of their metadata
// (a phone photo's GPS position included). Kept as sent when that is not smaller.
const SHRINKABLE = new Set(['image/jpeg', 'image/png', 'image/webp']);
const LONGEST_SIDE = 2400;

async function lighter(body: Buffer, contentType: string): Promise<{ body: Buffer; contentType: string; extension?: string }> {
  if (!SHRINKABLE.has(contentType)) return { body, contentType };
  try {
    const out = await sharp(body, { failOn: 'none' })
      .rotate()
      .resize({ width: LONGEST_SIDE, height: LONGEST_SIDE, fit: 'inside', withoutEnlargement: true })
      .webp({ quality: 82, effort: 4 })
      .toBuffer();
    return out.length < body.length * 0.9 ? { body: out, contentType: 'image/webp', extension: 'webp' } : { body, contentType };
  } catch {
    return { body, contentType };
  }
}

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
    if (sniffType(body) !== contentType) return jsonError(415, 'Le contenu du fichier ne correspond pas à son type.');
    if (contentType === 'image/svg+xml' && svgHasCode(body.toString('utf8'))) return jsonError(415, 'Ce SVG contient du code : exportez-le sans script.');
    const shrunk = await lighter(body, contentType);
    const blob = await put(safeFilename(request.headers.get('x-filename'), shrunk.extension || extension), shrunk.body, {
      access: 'public',
      addRandomSuffix: true,
      contentType: shrunk.contentType,
      // Every file gets a new name, so it never changes: browsers may keep it a year.
      cacheControlMaxAge: 60 * 60 * 24 * 365,
    });
    return Response.json({ url: blob.url });
  } catch {
    return jsonError(500, "Échec de l'upload.");
  }
}

// Drafts, published and earlier versions all count: a file is only unused when
// restoring any kept version would not need it either.
async function usedText(): Promise<string> {
  const { sections, history } = await exportContent();
  return JSON.stringify([sections, history]);
}

/** Every file sent from the admin, with whether the content still needs it. */
export async function GET(request: Request) {
  const denied = await requireAuth(request);
  if (denied) return denied;
  try {
    const used = await usedText();
    const files = [];
    let cursor: string | undefined;
    do {
      const page = await list({ cursor, limit: 1000 });
      files.push(...page.blobs);
      cursor = page.hasMore ? page.cursor : undefined;
    } while (cursor);
    files.sort((a, b) => Number(b.uploadedAt) - Number(a.uploadedAt));
    return Response.json(
      { files: files.map((file) => ({ url: file.url, name: file.pathname, size: file.size, at: file.uploadedAt, used: used.includes(file.url) })) },
      { headers: { 'Cache-Control': 'no-store' } },
    );
  } catch {
    return jsonError(500, 'Fichiers indisponibles.');
  }
}

/** Removes a file nothing uses any more. */
export async function DELETE(request: Request) {
  const denied = await requireAuth(request);
  if (denied) return denied;
  const url = new URL(request.url).searchParams.get('url') || '';
  if (!/^https:\/\/[\w-]+\.public\.blob\.vercel-storage\.com\//.test(url)) return jsonError(400, 'Fichier inconnu.');
  try {
    if ((await usedText()).includes(url)) return jsonError(409, 'Ce fichier est encore utilisé, au moins par une version de l’historique.');
    await del(url);
    await note('file-delete', url.split('/').pop());
    return Response.json({ ok: true });
  } catch {
    return jsonError(500, 'Suppression impossible.');
  }
}
