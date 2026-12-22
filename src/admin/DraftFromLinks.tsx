'use client';

import { useEffect, useRef, useState } from 'react';
import { Icon } from '@/components/ui/Icon';
import { draftProject, type ProjectDraft } from './adminApi';
import { errorText } from './when';

// What happens while the owner waits, said in turn: a minute is long without news.
const STEPS = ['Lecture des dépôts GitHub…', 'Lecture du site…', 'Gemini écrit la fiche, en français et en anglais…', 'Encore un instant…'];

/**
 * A project sheet written from the GitHub links and the site's address, for the
 * owner to check: a new one, or the empty fields of one already online.
 */
export function DraftFromLinks({
  onReady,
  onCancel,
  initial,
  completing = false,
}: {
  onReady: (draft: ProjectDraft) => void;
  onCancel: () => void;
  /** The links the sheet already has, ready to send. */
  initial?: { repos: string[]; site: string };
  /** Fills the empty fields of an existing sheet instead of starting one. */
  completing?: boolean;
}) {
  const [repos, setRepos] = useState(() => (initial?.repos || []).join('\n'));
  const [site, setSite] = useState(initial?.site || '');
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
      <h3 id="draft-title">{completing ? 'Compléter la fiche à partir de liens' : 'Préparer une fiche à partir de liens'}</h3>
      <p className="admin-field--hint">
        {completing
          ? 'Les dépôts et le site sont lus, puis Gemini remplit seulement les rubriques vides. Ce qui est déjà écrit ne change pas, et rien n’est publié.'
          : 'Les dépôts et le site sont lus, puis Gemini remplit la fiche. Rien n’est publié : tu relis, tu corriges, puis tu publies.'}
      </p>
      <p className="admin-field--hint">
        Des extraits (README, docs, titres des commits, texte du site) partent chez Google. Avec l’offre gratuite, Google peut les relire : pour le dépôt privé
        d’un client, demande-lui d’abord.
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
          {busy ? 'Préparation…' : completing ? 'Compléter la fiche' : 'Préparer la fiche'}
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
