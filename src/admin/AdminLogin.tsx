'use client';

import { useState, type FormEvent } from 'react';
import { Mark } from '@/components/layout/Mark';
import { login } from './adminApi';
import './admin.css';

export default function AdminLogin({ twoFactor, onLoggedIn }: { twoFactor: boolean; onLoggedIn: () => void }) {
  const [password, setPassword] = useState('');
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [shown, setShown] = useState(false);

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setLoading(true);
    setError('');
    try {
      await login(password, twoFactor ? code : undefined);
      onLoggedIn();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Échec de connexion.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-login">
      <form className="admin-login-form" onSubmit={onSubmit}>
        <Mark size={44} />
        <h1>Back-office</h1>
        <p>Le contenu du portfolio de Roméo Kouamé.</p>
        <div className="admin-field">
          <label htmlFor="admin-password">Mot de passe</label>
          <div className="admin-secret">
            <input
              id="admin-password"
              type={shown ? 'text' : 'password'}
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoFocus
            />
            <button type="button" aria-controls="admin-password" onClick={() => setShown(!shown)}>
              {shown ? 'Masquer' : 'Afficher'}
            </button>
          </div>
        </div>
        {twoFactor ? (
          <label className="admin-field">
            <span>Code à 6 chiffres de l’application d’authentification</span>
            <input
              inputMode="numeric"
              autoComplete="one-time-code"
              pattern="[0-9]{6}"
              maxLength={6}
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
            />
          </label>
        ) : null}
        {error ? (
          <p className="admin-editor--error" role="alert">
            {error}
          </p>
        ) : null}
        <button type="submit" className="admin-btn admin-btn--block" disabled={loading}>
          {loading ? 'Connexion…' : 'Se connecter'}
        </button>
        <p className="admin-field--hint">Sans geste pendant 30 minutes, la session se ferme. Ce que vous écriviez reste gardé sur cet appareil.</p>
      </form>
    </div>
  );
}
