'use client';

import { useState, type FormEvent } from 'react';
import { login } from './adminApi';
import './admin.css';

export default function AdminLogin({ twoFactor, onLoggedIn }: { twoFactor: boolean; onLoggedIn: () => void }) {
  const [password, setPassword] = useState('');
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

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
        <h1>Back-office</h1>
        <p>Connectez-vous pour gérer le contenu du portfolio.</p>
        <label className="admin-field">
          <span>Mot de passe</span>
          <input type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} autoFocus />
        </label>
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
        <button type="submit" className="admin-btn" disabled={loading}>
          {loading ? 'Connexion…' : 'Se connecter'}
        </button>
      </form>
    </div>
  );
}
