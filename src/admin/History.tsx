'use client';

import { useState } from 'react';
import { fetchHistory, restoreVersion, type HistoryEntry } from './adminApi';

const format = (iso: string) => new Date(iso).toLocaleString('fr-FR', { dateStyle: 'medium', timeStyle: 'short' });

/** Earlier versions of a section; one click puts one back online. */
export function History({ section, onRestored }: { section: string; onRestored: (data: unknown) => void }) {
  const [open, setOpen] = useState(false);
  const [entries, setEntries] = useState<HistoryEntry[] | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState<number | null>(null);

  const toggle = async () => {
    const next = !open;
    setOpen(next);
    if (next) {
      setError('');
      try {
        setEntries(await fetchHistory(section));
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Historique indisponible.');
      }
    }
  };

  const restore = async (entry: HistoryEntry) => {
    if (!window.confirm(`Remettre en ligne la version du ${format(entry.savedAt)} ? La version actuelle restera dans l’historique.`)) return;
    setBusy(entry.id);
    setError('');
    try {
      onRestored(await restoreVersion(section, entry.id));
      setEntries(await fetchHistory(section));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Restauration impossible.');
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="admin-history">
      <button type="button" className="admin-link-btn" aria-expanded={open} onClick={toggle}>
        {open ? 'Masquer l’historique' : 'Historique des versions'}
      </button>
      {open ? (
        <div>
          {error ? <p className="admin-field--error">{error}</p> : null}
          {entries && entries.length === 0 ? <p className="admin-field--hint">Aucune version précédente pour le moment.</p> : null}
          {entries && entries.length > 0 ? (
            <ul>
              {entries.map((entry) => (
                <li key={entry.id}>
                  <span>{format(entry.savedAt)}</span>
                  <button type="button" className="admin-link-btn" onClick={() => restore(entry)} disabled={busy !== null}>
                    {busy === entry.id ? 'Restauration…' : 'Restaurer'}
                  </button>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
