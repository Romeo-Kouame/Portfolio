import { getContent, resumeFor } from '@/lib/content';

// A short address that always leads to the current CV: /cv.pdf, or
// /cv.pdf?lang=en. The file behind it changes with each update in /admin.
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const resume = resumeFor(await getContent(), searchParams.get('lang') === 'en' ? 'en' : 'fr');
  if (!resume) return new Response('Not found', { status: 404 });
  // A path stays a path, so the redirection also holds behind another domain.
  return new Response(null, { status: 302, headers: { Location: resume, 'Cache-Control': 'public, max-age=300' } });
}
