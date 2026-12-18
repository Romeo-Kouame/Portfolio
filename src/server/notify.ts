import 'server-only';

/**
 * A push to the owner's phone through ntfy.sh (free, no account): only that a message came,
 * never who sent it or what it says, since the topic travels through a public server.
 * Off unless NTFY_TOPIC is set (npm run mail:setup offers it).
 */
export async function pushNewMessage(adminUrl: string): Promise<void> {
  const topic = process.env.NTFY_TOPIC;
  if (!topic) return;
  await fetch(`https://ntfy.sh/${encodeURIComponent(topic)}`, {
    method: 'POST',
    body: 'Nouveau message reçu sur le portfolio. Touchez pour l’ouvrir dans l’admin.',
    headers: { Title: 'Portfolio - nouveau message', Tags: 'envelope', Click: adminUrl },
    signal: AbortSignal.timeout(4000),
  });
}
