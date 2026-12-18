'use client';

import Image from 'next/image';
import { useEffect, useState } from 'react';
import { canOptimize } from '@/lib/image';
import { fetchFiles, removeFile, type StoredFile } from './adminApi';
import { errorText, when } from './when';

const weight = (bytes: number) =>
  bytes > 1024 * 1024 ? `${(bytes / 1024 / 1024).toFixed(1).replace('.', ',')} Mo` : `${Math.max(1, Math.round(bytes / 1024))} Ko`;

/** Pictures and PDFs sent from here, and those nothing uses any more. */
export function FilesPanel() {
  const [files, setFiles] = useState<StoredFile[] | null>(null);
  const [error, setError] = useState('');
  const [unusedOnly, setUnusedOnly] = useState(false);

  useEffect(() => {
    fetchFiles()
      .then(setFiles)
      .catch((err: unknown) => setError(errorText(err, 'Fichiers indisponibles.')));
  }, []);

  const remove = async (file: StoredFile) => {
    if (!window.confirm(`Supprimer définitivement ${file.name} ?`)) return;
    setError('');
    try {
      await removeFile(file.url);
      setFiles((list) => (list || []).filter((item) => item.url !== file.url));
    } catch (err) {
      setError(errorText(err, 'Suppression impossible.'));
    }
  };

  const unused = (files || []).filter((file) => !file.used);
  const shown = unusedOnly ? unused : files || [];
  return (
    <div className="admin-editor">
      <h2>Fichiers</h2>
      <p className="admin-field--hint">Un fichier utilisé, même par une ancienne version, ne peut pas être supprimé.</p>
      {error ? (
        <p className="admin-editor--error" role="alert">
          {error}
        </p>
      ) : null}
      {!files && !error ? <p>Chargement…</p> : null}
      {files ? (
        <>
          <p>
            {files.length} fichier(s), {weight(files.reduce((sum, file) => sum + file.size, 0))}. {unused.length} inutilisé(s),{' '}
            {weight(unused.reduce((sum, file) => sum + file.size, 0))}.
          </p>
          <label className="admin-field--checkbox">
            <input type="checkbox" checked={unusedOnly} onChange={(event) => setUnusedOnly(event.target.checked)} />
            Voir seulement les inutilisés
          </label>
          <ul className="admin-files">
            {shown.map((file) => (
              <li key={file.url}>
                {/\.(jpe?g|png|webp|avif|gif|svg)$/i.test(file.name) ? (
                  <Image src={file.url} alt="" width={64} height={64} className="admin-field--preview" unoptimized={!canOptimize(file.url)} />
                ) : (
                  <span className="admin-field--preview admin-field--preview-empty">PDF</span>
                )}
                <span>
                  <a href={file.url} target="_blank" rel="noreferrer">
                    {file.name}
                  </a>
                  <span className="admin-field--hint">
                    {weight(file.size)}, {when(file.at)}, {file.used ? 'utilisé' : 'inutilisé'}
                  </span>
                </span>
                {file.used ? null : (
                  <button type="button" className="admin-link-btn admin-link-btn--danger" onClick={() => remove(file)}>
                    Supprimer
                  </button>
                )}
              </li>
            ))}
          </ul>
        </>
      ) : null}
    </div>
  );
}
