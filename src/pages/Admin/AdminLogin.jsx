import React, { useState } from 'react';
import { login } from './adminApi';
import './admin.css';

export default function AdminLogin({ onLoggedIn }) {
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        try {
            await login(password);
            onLoggedIn();
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="admin-login">
            <form className="admin-login-form" onSubmit={handleSubmit}>
                <h1>Back-office</h1>
                <p>Connecte-toi pour gérer le contenu du portfolio.</p>
                <label className="admin-field">
                    <span>Mot de passe</span>
                    <input
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        autoFocus
                    />
                </label>
                {error && <p className="admin-editor--error">{error}</p>}
                <button type="submit" className="admin-btn" disabled={loading}>
                    {loading ? 'Connexion...' : 'Se connecter'}
                </button>
            </form>
        </div>
    );
}
