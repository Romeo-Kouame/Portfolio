import 'server-only';

/**
 * A push to the owner's phone through ntfy.sh (free, no account): only that a message came,
 * never who sent it or what it says, since the topic travels through a public server.
 * Off unless NTFY_TOPIC is set (npm run mail:setup offers it).
 */
export async function pushNewMessage(adminUrl: string, mailFailed = false): Promise<void> {
  const topic = process.env.NTFY_TOPIC;
  if (!topic) return;
  await fetch(`https://ntfy.sh/${encodeURIComponent(topic)}`, {
    method: 'POST',
    body: mailFailed
      ? 'Nouveau message reçu, mais l’e-mail n’est pas parti : il n’est que dans l’admin. Vérifiez le mot de passe d’application Gmail.'
      : 'Nouveau message reçu sur le portfolio. Touchez pour l’ouvrir dans l’admin.',
    // Header values must stay plain ASCII.
    headers: {
      Title: mailFailed ? 'Portfolio - message recu, e-mail en echec' : 'Portfolio - nouveau message',
      Tags: mailFailed ? 'warning' : 'envelope',
      Priority: mailFailed ? 'high' : 'default',
      Click: adminUrl,
    },
    signal: AbortSignal.timeout(4000),
  });
}
