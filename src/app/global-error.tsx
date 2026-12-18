'use client';

import { useEffect } from 'react';

// Last resort, when even the layout failed: plain HTML, no site styles.
export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    void fetch('/api/log', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: error.message, digest: error.digest, url: window.location.pathname }),
      keepalive: true,
    }).catch(() => undefined);
  }, [error]);

  return (
    <html lang="fr">
      <body
        style={{
          margin: 0,
          minHeight: '100vh',
          display: 'grid',
          placeItems: 'center',
          background: '#aee1ff',
          color: '#111111',
          fontFamily: 'system-ui, sans-serif',
        }}
      >
        <main style={{ maxWidth: '32rem', padding: '2rem' }}>
          <h1>Le site a rencontré une erreur.</h1>
          <p>Elle a été signalée. / The site hit an error. It has been reported.</p>
          <button
            type="button"
            onClick={reset}
            style={{
              marginTop: '1rem',
              padding: '0.75rem 1.25rem',
              border: '2.5px solid #111111',
              borderRadius: 10,
              background: '#d32f2f',
              color: '#ffffff',
              fontWeight: 800,
            }}
          >
            Réessayer / Try again
          </button>
        </main>
      </body>
    </html>
  );
}
