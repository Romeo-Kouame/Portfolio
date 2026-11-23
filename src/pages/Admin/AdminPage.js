import '../../styles/legacyFonts.css';
import React, { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet';
import { checkAuth } from './adminApi';
import AdminLogin from './AdminLogin';
import AdminDashboard from './AdminDashboard';

export default function AdminPage() {
    const [status, setStatus] = useState('checking'); // checking | loggedOut | loggedIn

    useEffect(() => {
        checkAuth().then((ok) => setStatus(ok ? 'loggedIn' : 'loggedOut'));
    }, []);

    return (
        <div>
            <Helmet>
                <title>Admin — Roméo Kouamé</title>
                <meta name="robots" content="noindex, nofollow" />
            </Helmet>
            {status === 'checking' && <p style={{ padding: '2rem' }}>Chargement...</p>}
            {status === 'loggedOut' && <AdminLogin onLoggedIn={() => setStatus('loggedIn')} />}
            {status === 'loggedIn' && <AdminDashboard onLoggedOut={() => setStatus('loggedOut')} />}
        </div>
    );
}
