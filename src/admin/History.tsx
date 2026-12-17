'use client';

import { useState } from 'react';
import { fetchHistory, fetchVersion, restoreVersion, type HistoryEntry } from './adminApi';
import { compareVersions, type Change } from './checks';
import type { SectionConfig } from './types';
import { errorText, when } from './when';

interface Props {
  section: string;
  config: SectionConfig;
  /** What the editor shows now, to compare with. */
  current: unknown;
  onRestored: (data: unknown, version: string) => void;
}

const SHOWN = 30;

/** Earlier versions of a section: look at the differences, then put one back online. */
export function History({ section, config, current, onRestored }: Props) {
  const [open, setOpen] = useState(false);
  const [entries, setEntries] = useState<HistoryEntry[] | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [looked, setLooked] = useState<{ id: number; changes: Change[] } | null>(null);

  const attempt = async (task: () => Promise<void>, fallback: string) => {
    setBusy(true);
    setError('');
    try {
      await task();
    } catch (err) {
      setError(errorText(err, fallback));
    } finally {
      setBusy(false);
    }
  };

  const toggle = () => {
    setOpen(!open);
    if (!open) void attempt(async () => setEntries(await fetchHistory(section)), 'Historique indisponible.');
  };

  const compare = (entry: HistoryEntry) =>
    attempt(async () => {
      const earlier = await fetchVersion(section, entry.id);
      const name = (item: Parameters<NonNullable<typeof config.summarize>>[0]) =>
        String(item.projectName || (config.summarize ? config.summarize(item) : item.id)).split(/ — | · /)[0];
      setLooked({ id: entry.id, changes: compareVersions(current, earlier, config.fields, name) });
    }, 'Version introuvable.');

  const restore = (entry: HistoryEntry) =>
    attempt(async () => {
      if (!window.confirm(`Remettre en ligne la version du ${when(entry.savedAt)} ? La version actuelle restera dans l’historique.`)) return;
      const { data, version } = await restoreVersion(section, entry.id);
      onRestored(data, version);
      setLooked(null);
      setEntries(await fetchHistory(section));
    }, 'Restauration impossible.');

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
                  <span>{when(entry.savedAt)}</span>
                  {looked?.id === entry.id ? (
                    <button type="button" className="admin-btn" onClick={() => restore(entry)} disabled={busy}>
                      Remettre en ligne
                    </button>
                  ) : (
                    <button type="button" className="admin-link-btn" onClick={() => compare(entry)} disabled={busy}>
                      Comparer
                    </button>
                  )}
                  {looked?.id === entry.id ? (
                    <div className="admin-changes">
                      {looked.changes.length === 0 ? <p>Aucune différence avec ce qui est affiché ici.</p> : <p>Ce qui changerait sur le site :</p>}
                      <dl>
                        {looked.changes.slice(0, SHOWN).map((change, i) => (
                          <div key={`${change.where}-${i}`}>
                            <dt>{change.where}</dt>
                            <dd>
                              <del>{change.before}</del>
                            </dd>
                            <dd>
                              <ins>{change.after}</ins>
                            </dd>
                          </div>
                        ))}
                      </dl>
                      {looked.changes.length > SHOWN ? <p>Et {looked.changes.length - SHOWN} autres différences.</p> : null}
                    </div>
                  ) : null}
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
