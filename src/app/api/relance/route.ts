import { jsonError } from '@/server/http';
import { claimOverdue } from '@/server/messages';
import { pushOverdue } from '@/server/notify';

export const dynamic = 'force-dynamic';

/**
 * Called every morning by Vercel (vercel.json): reminds the owner of the messages left
 * without an answer. Open to anyone, as it says nothing and each message rings only once.
 */
export async function GET(request: Request) {
  // Elsewhere than in production there is no phone to ring, and previews share the database.
  if (!process.env.NTFY_TOPIC) return Response.json({ ok: true });
  try {
    const count = await claimOverdue();
    if (count) await pushOverdue(new URL('/admin', request.url).toString(), count);
    return Response.json({ ok: true }, { headers: { 'Cache-Control': 'no-store' } });
  } catch {
    return jsonError(500, 'Rappel indisponible.');
  }
}
