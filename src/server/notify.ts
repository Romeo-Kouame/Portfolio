import 'server-only';

/**
 * A push to the owner's phone through ntfy.sh (free, no account). It never says who wrote
 * or from which device, since the topic travels through a public server.
 * Off unless NTFY_TOPIC is set (npm run mail:setup offers it).
 */
async function push(body: string, headers: Record<string, string>): Promise<void> {
  const topic = process.env.NTFY_TOPIC;
  if (!topic) return;
  await fetch(`https://ntfy.sh/${encodeURIComponent(topic)}`, {
    method: 'POST',
    body,
    // Header values must stay plain ASCII.
    headers,
    signal: AbortSignal.timeout(4000),
  });
}

export async function pushNewMessage(adminUrl: string, mailFailed = false): Promise<void> {
  await push(
    mailFailed
      ? 'Nouveau message reçu, mais l’e-mail n’est pas parti : il n’est que dans l’admin. Vérifiez le mot de passe d’application Gmail.'
      : 'Nouveau message reçu sur le portfolio. Touchez pour l’ouvrir dans l’admin.',
    {
      Title: mailFailed ? 'Portfolio - message recu, e-mail en echec' : 'Portfolio - nouveau message',
      Tags: mailFailed ? 'warning' : 'envelope',
      Priority: mailFailed ? 'high' : 'default',
      Click: adminUrl,
    },
  );
}

/** Someone has just opened the admin: Gmail does not ring for the notice placed in the inbox. */
export async function pushLogin(adminUrl: string): Promise<void> {
  await push('Une connexion à votre back-office vient d’avoir lieu. Si ce n’est pas vous, touchez pour ouvrir l’admin, puis Sécurité.', {
    Title: 'Portfolio - connexion au back-office',
    Tags: 'key',
    Priority: 'default',
    Click: adminUrl,
  });
}
