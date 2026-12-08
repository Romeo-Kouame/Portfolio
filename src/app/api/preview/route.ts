import { draftMode } from 'next/headers';
import { redirect } from 'next/navigation';
import { requireAuth } from '@/server/auth';

export const dynamic = 'force-dynamic';

// Only paths on this site, never "//other.site" (no open redirect).
function safePath(value: string | null): string {
  return value && /^\/(?!\/)[\w\-/.#?=&%]*$/.test(value) ? value : '/';
}

/** Turns on Draft Mode for the signed-in owner, then opens the page to preview. */
export async function GET(request: Request) {
  const denied = await requireAuth(request);
  if (denied) return denied;
  (await draftMode()).enable();
  redirect(safePath(new URL(request.url).searchParams.get('path')));
}
