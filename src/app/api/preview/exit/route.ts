import { draftMode } from 'next/headers';

/** Leaves the preview and goes back to the published page. */
export async function POST(request: Request) {
  (await draftMode()).disable();
  const referer = request.headers.get('referer');
  let path = '/';
  try {
    if (referer) {
      const url = new URL(referer);
      if (url.host === new URL(request.url).host) path = url.pathname;
    }
  } catch {
    // Unreadable referer: back to the home page.
  }
  return new Response(null, { status: 303, headers: { Location: path } });
}
