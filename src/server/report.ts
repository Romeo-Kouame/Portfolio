// Errors go to the server log, and to Sentry when SENTRY_DSN is set. A plain
// HTTP call to Sentry's envelope endpoint: no SDK, nothing added to the pages.

interface Report {
  message: string;
  stack?: string;
  digest?: string;
  url?: string;
  source: 'server' | 'browser';
}

function parseDsn(dsn: string): { endpoint: string; key: string } | null {
  try {
    const url = new URL(dsn);
    const project = url.pathname.replace(/^\//, '');
    if (!url.username || !project) return null;
    return { endpoint: `${url.protocol}//${url.host}/api/${project}/envelope/`, key: url.username };
  } catch {
    return null;
  }
}

export async function reportError(report: Report): Promise<void> {
  console.error(`[${report.source}] ${report.message}`, report.digest ? `(digest ${report.digest})` : '', report.url || '');
  const dsn = process.env.SENTRY_DSN;
  const target = dsn ? parseDsn(dsn) : null;
  if (!target) return;

  const eventId = crypto.randomUUID().replace(/-/g, '');
  const event = {
    event_id: eventId,
    timestamp: Date.now() / 1000,
    platform: 'javascript',
    level: 'error',
    environment: process.env.VERCEL_ENV || process.env.NODE_ENV,
    release: process.env.VERCEL_GIT_COMMIT_SHA,
    tags: { source: report.source, digest: report.digest },
    request: report.url ? { url: report.url } : undefined,
    exception: { values: [{ type: 'Error', value: report.message.slice(0, 1000), stacktrace: undefined }] },
    extra: report.stack ? { stack: report.stack.slice(0, 8000) } : undefined,
  };
  const envelope = [JSON.stringify({ event_id: eventId, sent_at: new Date().toISOString() }), JSON.stringify({ type: 'event' }), JSON.stringify(event)].join(
    '\n',
  );
  try {
    await fetch(target.endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-sentry-envelope',
        'X-Sentry-Auth': `Sentry sentry_version=7, sentry_key=${target.key}, sentry_client=portfolio/1.0`,
      },
      body: envelope,
    });
  } catch {
    // Reporting must never break the page.
  }
}
