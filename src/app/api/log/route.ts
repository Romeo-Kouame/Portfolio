import { readJson } from '@/server/http';
import { hit } from '@/server/rateLimit';
import { reportError } from '@/server/report';

// Errors seen in the visitor's browser (error boundary). Small and rate-limited.
export async function POST(request: Request) {
  try {
    const limit = await hit(request, 'log', 20, 60 * 60);
    if (limit.limited) return new Response(null, { status: 204 });
  } catch {
    // No counter available: still accept the report.
  }
  const body = await readJson<{ message: string; digest: string; url: string }>(request);
  if (body?.message) {
    await reportError({
      message: String(body.message).slice(0, 500),
      digest: typeof body.digest === 'string' ? body.digest.slice(0, 100) : undefined,
      url: typeof body.url === 'string' ? body.url.slice(0, 300) : undefined,
      source: 'browser',
    });
  }
  return new Response(null, { status: 204 });
}
