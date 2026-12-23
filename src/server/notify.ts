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

/** Messages have waited a day: still time to answer within the 48 hours promised on the site. */
export async function pushOverdue(adminUrl: string, count: number): Promise<void> {
  await push(
    count > 1
      ? `${count} messages du portfolio attendent une réponse depuis plus de 24 heures. Touchez pour les ouvrir.`
      : 'Un message du portfolio attend une réponse depuis plus de 24 heures. Touchez pour l’ouvrir.',
    { Title: 'Portfolio - message sans reponse', Tags: 'hourglass', Priority: 'default', Click: adminUrl },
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
