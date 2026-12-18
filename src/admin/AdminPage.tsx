'use client';

import { useEffect, useState } from 'react';
import AdminDashboard from './AdminDashboard';
import AdminLogin from './AdminLogin';
import { checkAuth } from './adminApi';

type Status = 'checking' | 'loggedOut' | 'loggedIn';

export default function AdminPage() {
  const [status, setStatus] = useState<Status>('checking');
  const [twoFactor, setTwoFactor] = useState(false);

  useEffect(() => {
    checkAuth().then((auth) => {
      setTwoFactor(auth.twoFactor);
      setStatus(auth.authenticated ? 'loggedIn' : 'loggedOut');
    });
  }, []);

  if (status === 'checking') return <p className="admin-loading">Chargement…</p>;
  if (status === 'loggedOut') return <AdminLogin twoFactor={twoFactor} onLoggedIn={() => setStatus('loggedIn')} />;
  return <AdminDashboard twoFactor={twoFactor} onLoggedOut={() => setStatus('loggedOut')} />;
}
