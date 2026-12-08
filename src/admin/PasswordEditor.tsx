'use client';

import { useState, type FormEvent } from 'react';
import { changePassword } from './adminApi';

const MIN_LENGTH = 8;

export default function PasswordEditor() {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [status, setStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const [error, setError] = useState('');

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError('');
    if (newPassword.length < MIN_LENGTH) {
      setStatus('error');
      setError(`Le nouveau mot de passe doit faire au moins ${MIN_LENGTH} caractères.`);
      return;
    }
    if (newPassword !== confirmPassword) {
      setStatus('error');
      setError('Les deux nouveaux mots de passe ne correspondent pas.');
      return;
    }
    setStatus('saving');
    try {
      await changePassword(currentPassword, newPassword);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setStatus('saved');
    } catch (err) {
      setStatus('error');
      setError(err instanceof Error ? err.message : 'Échec du changement de mot de passe.');
    }
  };

  return (
    <form className="admin-editor" onSubmit={onSubmit}>
      <h2>Mot de passe</h2>
      <p className="admin-field--hint">Les autres sessions ouvertes seront déconnectées.</p>
      <label className="admin-field">
        <span>Mot de passe actuel</span>
        <input type="password" autoComplete="current-password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} />
      </label>
      <label className="admin-field">
        <span>Nouveau mot de passe ({MIN_LENGTH} caractères minimum)</span>
        <input type="password" autoComplete="new-password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} />
      </label>
      <label className="admin-field">
        <span>Confirmer le nouveau mot de passe</span>
        <input type="password" autoComplete="new-password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} />
      </label>
      <div className="admin-editor--actions">
        <button type="submit" className="admin-btn" disabled={status === 'saving'}>
          {status === 'saving' ? 'Enregistrement…' : 'Changer le mot de passe'}
        </button>
        <span role="status">
          {status === 'saved' ? <span className="admin-editor--success">Mot de passe changé ✓</span> : null}
          {status === 'error' ? <span className="admin-editor--error">{error}</span> : null}
        </span>
      </div>
    </form>
  );
}
