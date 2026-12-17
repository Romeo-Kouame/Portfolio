import { requireAuth } from '@/server/auth';
import { jsonError, readJson } from '@/server/http';
import { checkLinks } from '@/server/links';

export const maxDuration = 30;

/** Says which of these addresses no longer answer. */
export async function POST(request: Request) {
  const denied = await requireAuth(request);
  if (denied) return denied;
  const body = await readJson<{ urls: unknown[] }>(request);
  if (!Array.isArray(body?.urls)) return jsonError(400, 'Liens manquants.');
  const urls = body.urls.filter((url): url is string => typeof url === 'string' && url.length < 2000);
  return Response.json({ links: await checkLinks(urls) });
}
