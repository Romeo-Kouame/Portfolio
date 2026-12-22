'use client';

import { useEffect, useRef, useState } from 'react';
import { Icon } from '@/components/ui/Icon';
import { draftProject, type ProjectDraft } from './adminApi';
import { errorText } from './when';

// What happens while the owner waits, said in turn: a minute is long without news.
const STEPS = ['Lecture des dépôts GitHub…', 'Lecture du site…', 'Gemini écrit la fiche, en français et en anglais…', 'Encore un instant…'];

/** A new project sheet, written from the GitHub links and the site's address, for the owner to check. */
export function DraftFromLinks({ onReady, onCancel }: { onReady: (draft: ProjectDraft) => void; onCancel: () => void }) {
  const [repos, setRepos] = useState('');
  const [site, setSite] = useState('');
  const [context, setContext] = useState('');
  const [step, setStep] = useState(-1);
  const [error, setError] = useState('');
  const stop = useRef<AbortController | null>(null);
  const busy = step >= 0;

  useEffect(() => {
    if (!busy) return;
    const timer = window.setInterval(() => setStep((now) => Math.min(now + 1, STEPS.length - 1)), 12_000);
    return () => window.clearInterval(timer);
  }, [busy]);
  useEffect(() => () => stop.current?.abort(), []);

  const links = repos
    .split(/[\s,]+/)
    .map((link) => link.trim())
    .filter(Boolean);

  const run = async () => {
    if (links.length === 0 && !site.trim()) {
      setError('Mets au moins un lien GitHub ou le lien du site.');
      return;
    }
    const controller = new AbortController();
    stop.current = controller;
    setError('');
    setStep(0);
    try {
      const draft = await draftProject({ repos: links, site: site.trim(), context: context.trim() }, controller.signal);
      onReady(draft);
    } catch (err) {
      if (!controller.signal.aborted) setError(errorText(err, 'La préparation a échoué.'));
    } finally {
      setStep(-1);
    }
  };

  return (
    <form
      className="admin-list-item admin-list-item--new admin-draft"
      aria-labelledby="draft-title"
      onSubmit={(event) => {
        event.preventDefault();
        void run();
      }}
    >
      <h3 id="draft-title">Préparer une fiche à partir de liens</h3>
      <p className="admin-field--hint">
        Les dépôts et le site sont lus, puis Gemini remplit la fiche. Rien n’est publié : tu relis, tu corriges, puis tu publies.
      </p>
      <label className="admin-field">
        <span>Lien(s) GitHub, un par ligne</span>
        <textarea
          value={repos}
          onChange={(event) => setRepos(event.target.value)}
          rows={3}
          placeholder="https://github.com/Romeo-Kouame/mon-projet"
          disabled={busy}
          spellCheck={false}
        />
      </label>
      <label className="admin-field">
        <span>Lien du site ou de l’application</span>
        <input
          type="url"
          inputMode="url"
          value={site}
          onChange={(event) => setSite(event.target.value)}
          placeholder="https://mon-projet.vercel.app"
          disabled={busy}
        />
      </label>
      <label className="admin-field">
        <span>Contexte (facultatif) : ce qu’aucun dépôt ne dit</span>
        <textarea
          value={context}
          onChange={(event) => setContext(event.target.value)}
          rows={2}
          placeholder="Projet pour un client, fait en binôme, l’application mobile n’est pas finie…"
          disabled={busy}
        />
      </label>
      <div className="admin-editor--actions">
        <button type="submit" className="admin-btn" disabled={busy}>
          <Icon name="sparkle" size={18} />
          {busy ? 'Préparation…' : 'Préparer la fiche'}
        </button>
        <button
          type="button"
          className="admin-link-btn"
          onClick={() => {
            stop.current?.abort();
            onCancel();
          }}
        >
          Annuler
        </button>
      </div>
      <div role="status" aria-live="polite">
        {busy ? <p className="admin-field--hint">{STEPS[step]} Compte une minute environ.</p> : null}
        {error ? <p className="admin-field--error">{error}</p> : null}
      </div>
    </form>
  );
}
