'use client';

import { useState } from 'react';
import { previewSection, saveSection, type PreviewSize } from './adminApi';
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

  const run = async (kind: 'saving' | 'previewing', task: () => Promise<void>): Promise<boolean> => {
    setStatus(kind);
    setError('');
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
    publish: (data: unknown) =>
      run('saving', async () => {
        onSaved(data, await saveSection(section, data, version));
        dropLocalDraft(section);
      }),
    preview: (data: unknown, path: string, size?: PreviewSize) => run('previewing', () => previewSection(section, data, path, size)),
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

/** The two ways to look at a change before publishing it. */
export function PreviewButtons({ onPreview, disabled }: { onPreview: (size: PreviewSize) => void; disabled?: boolean }) {
  return (
    <>
      <button type="button" className="admin-link-btn" onClick={() => onPreview('desktop')} disabled={disabled}>
        Prévisualiser
      </button>
      <button type="button" className="admin-link-btn" onClick={() => onPreview('mobile')} disabled={disabled}>
        Sur téléphone
      </button>
    </>
  );
}
