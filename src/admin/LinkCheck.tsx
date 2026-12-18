'use client';

import { useState } from 'react';
import { checkLinks, type LinkResult } from './adminApi';
import { errorText } from './when';

/** Opens every link of the section once, and says which ones no longer answer. */
export function LinkCheck({ urls }: { urls: string[] }) {
  const [results, setResults] = useState<LinkResult[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const run = async () => {
    setBusy(true);
    setError('');
    try {
      setResults(await checkLinks(urls));
    } catch (err) {
      setError(errorText(err, 'Vérification impossible.'));
    } finally {
      setBusy(false);
    }
  };

  const broken = results?.filter((link) => !link.ok) || [];
  return (
    <div className="admin-history">
      <button type="button" className="admin-link-btn" onClick={run} disabled={busy}>
        {busy ? 'Vérification…' : `Vérifier les liens (${urls.length})`}
      </button>
      <div role="status">
        {error ? <p className="admin-field--error">{error}</p> : null}
        {results && broken.length === 0 ? <p className="admin-editor--success">Tous les liens répondent ✓</p> : null}
        {broken.length > 0 ? (
          <ul>
            {broken.map((link) => (
              <li key={link.url}>
                <a href={link.url} target="_blank" rel="noreferrer">
                  {link.url}
                </a>
                <span className="admin-editor--error">{link.detail}</span>
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </div>
  );
}
