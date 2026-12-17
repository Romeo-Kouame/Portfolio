'use client';

import { useEffect, useState } from 'react';
import { fetchJournal, logoutEverywhere, type JournalEntry } from './adminApi';
import PasswordEditor from './PasswordEditor';
import { sectionConfigs } from './sectionConfigs';
import { errorText, when } from './when';

const EVENTS: Record<string, string> = {
  login: 'Connexion',
  'login-failed': 'Connexion refusée',
  'logout-all': 'Tous les appareils déconnectés',
  password: 'Mot de passe changé',
  publish: 'Publication',
  restore: 'Version restaurée',
  'file-delete': 'Fichier supprimé',
  export: 'Sauvegarde téléchargée',
};

/** Who came in, what was done, and the ways to shut the door. */
export function SecurityPanel({ twoFactor, onLoggedOut }: { twoFactor: boolean; onLoggedOut: () => void }) {
  const [journal, setJournal] = useState<JournalEntry[] | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchJournal()
      .then(setJournal)
      .catch((err: unknown) => setError(errorText(err, 'Journal indisponible.')));
  }, []);

  const everywhere = async () => {
    if (!window.confirm('Déconnecter tous les appareils, y compris celui-ci ?')) return;
    try {
      await logoutEverywhere();
      onLoggedOut();
    } catch (err) {
      setError(errorText(err, 'Déconnexion impossible.'));
    }
  };

  return (
    <>
      <div className="admin-editor">
        <h2>Accès</h2>
        <p>
          {twoFactor
            ? 'La connexion demande un mot de passe et un code à usage unique.'
            : 'La connexion ne demande qu’un mot de passe. Ajoutez le code à usage unique : la marche à suivre est dans ADMIN_SETUP.md.'}
        </p>
        <div className="admin-editor--actions">
          <button type="button" className="admin-btn" onClick={everywhere}>
            Déconnecter tous les appareils
          </button>
        </div>
      </div>
      <PasswordEditor />
      <div className="admin-editor">
        <h2>Journal</h2>
        {error ? (
          <p className="admin-editor--error" role="alert">
            {error}
          </p>
        ) : null}
        {!journal && !error ? <p>Chargement…</p> : null}
        {journal && journal.length === 0 ? <p>Rien pour le moment.</p> : null}
        {journal && journal.length > 0 ? (
          <div className="admin-history">
            <ul>
              {journal.map((entry) => (
                <li key={entry.id}>
                  <span>
                    <strong>{EVENTS[entry.event] || entry.event}</strong>
                    {entry.detail ? ` : ${sectionConfigs[entry.detail]?.title || entry.detail}` : ''}
                  </span>
                  <time dateTime={entry.at}>{when(entry.at)}</time>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </div>
    </>
  );
}
