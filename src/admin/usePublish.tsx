'use client';

import { useState } from 'react';
import { previewSection, saveSection, type PreviewSize, type ShownPreview } from './adminApi';
import { dropLocalDraft } from './localDraft';
import { errorText } from './when';

export type SaveStatus = 'idle' | 'saving' | 'saved' | 'previewing' | 'error';

/** What the dashboard gives each editor. */
export interface EditorLink {
  /** Version the editor started from. */
  version: string;
  onSaved: (data: unknown, version: string) => void;
  onDirty: (dirty: boolean) => void;
}

/** Publishing and previewing a section, with the status the editor shows. */
export function usePublish(section: string, { version, onSaved }: Pick<EditorLink, 'version' | 'onSaved'>) {
  const [status, setStatus] = useState<SaveStatus>('idle');
  const [error, setError] = useState('');
  const [shown, setShown] = useState<ShownPreview | null>(null);

  const run = async (kind: 'saving' | 'previewing', task: () => Promise<void>): Promise<boolean> => {
    setStatus(kind);
    setError('');
    setShown(null);
    try {
      await task();
      setStatus(kind === 'saving' ? 'saved' : 'idle');
      if (kind === 'saving') window.setTimeout(() => setStatus((now) => (now === 'saved' ? 'idle' : now)), 2500);
      return true;
    } catch (err) {
      setStatus('error');
      setError(errorText(err, 'Erreur inattendue.'));
      return false;
    }
  };

  return {
    status,
    error,
    /** The last preview opened, kept to open it again. */
    shown,
    publish: (data: unknown) =>
      run('saving', async () => {
        onSaved(data, await saveSection(section, data, version));
        dropLocalDraft(section);
      }),
    preview: (data: unknown, path: string, size?: PreviewSize) =>
      run('previewing', async () => {
        setShown(await previewSection(section, data, path, size));
      }),
  };
}

export function StatusLine({ status, error }: { status: SaveStatus; error: string }) {
  return (
    <span role="status" aria-live="polite">
      {status === 'saving' ? 'Publication…' : null}
      {status === 'previewing' ? 'Préparation de l’aperçu…' : null}
      {status === 'saved' ? <span className="admin-editor--success">Publié ✓</span> : null}
      {status === 'error' ? <span className="admin-editor--error">{error}</span> : null}
    </span>
  );
}

/**
 * The two ways to look at a change before publishing it: the public page,
 * with the unpublished changes, in a new tab or in a window the size of a phone.
 */
export function PreviewButtons({ onPreview, disabled, shown }: { onPreview: (size: PreviewSize) => void; disabled?: boolean; shown?: ShownPreview | null }) {
  return (
    <>
      <button
        type="button"
        className="admin-link-btn"
        onClick={() => onPreview('desktop')}
        disabled={disabled}
        title="Ouvre la page publique avec tes changements non publiés"
      >
        Prévisualiser
      </button>
      <button type="button" className="admin-link-btn" onClick={() => onPreview('mobile')} disabled={disabled} title="La même page, à la taille d’un téléphone">
        Sur téléphone
      </button>
      {shown ? (
        <span className="admin-field--hint" role="status">
          {shown.opened ? 'Aperçu ouvert dans un nouvel onglet. ' : 'Ton navigateur a bloqué le nouvel onglet. '}
          <a href={shown.url} target="_blank" rel="noopener">
            {shown.opened ? 'Rien ne s’affiche ? L’ouvrir ici' : 'Ouvrir l’aperçu'}
          </a>
        </span>
      ) : null}
    </>
  );
}
