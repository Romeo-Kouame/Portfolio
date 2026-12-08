'use client';

import { useState } from 'react';
import { previewSection, saveSection } from './adminApi';

export type SaveStatus = 'idle' | 'saving' | 'saved' | 'previewing' | 'error';

/** Publishing and previewing a section, with the status the editor shows. */
export function usePublish(section: string) {
  const [status, setStatus] = useState<SaveStatus>('idle');
  const [error, setError] = useState('');

  const run = async (kind: 'saving' | 'previewing', task: () => Promise<void>): Promise<boolean> => {
    setStatus(kind);
    setError('');
    try {
      await task();
      setStatus(kind === 'saving' ? 'saved' : 'idle');
      if (kind === 'saving') window.setTimeout(() => setStatus('idle'), 2500);
      return true;
    } catch (err) {
      setStatus('error');
      setError(err instanceof Error ? err.message : 'Erreur inattendue.');
      return false;
    }
  };

  return {
    status,
    error,
    publish: (data: unknown) => run('saving', () => saveSection(section, data)),
    preview: (data: unknown, path: string) => run('previewing', () => previewSection(section, data, path)),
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
