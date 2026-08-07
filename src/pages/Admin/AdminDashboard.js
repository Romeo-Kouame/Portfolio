import React, { useEffect, useState } from 'react';
import { fetchAllContent, fetchVisitCount, logout } from './adminApi';
import { sectionConfigs, sectionOrder } from './sectionConfigs';
import ObjectEditor from './ObjectEditor';
import ListEditor from './ListEditor';
import './admin.css';

export default function AdminDashboard({ onLoggedOut }) {
    const [content, setContent] = useState(null);
    const [error, setError] = useState('');
    const [activeSection, setActiveSection] = useState(sectionOrder[0]);
    const [visitCount, setVisitCount] = useState(null);

    useEffect(() => {
        fetchAllContent()
            .then(setContent)
            .catch((err) => setError(err.message));
        fetchVisitCount().then(setVisitCount);
    }, []);

    const handleLogout = async () => {
        await logout();
        onLoggedOut();
    };

    if (error) {
        return (
            <div className="admin-shell">
                <p className="admin-editor--error">{error}</p>
            </div>
        );
    }

    if (!content) {
        return (
            <div className="admin-shell">
                <p>Chargement...</p>
            </div>
        );
    }

    const config = sectionConfigs[activeSection];
    const initialValue = content[activeSection] !== null && content[activeSection] !== undefined
        ? content[activeSection]
        : config.fallback;

    return (
        <div className="admin-shell">
            <header className="admin-header">
                <h1>Back-office — Roméo Kouamé</h1>
                <div className="admin-header--actions">
                    {visitCount !== null && (
                        <span className="admin-visit-count" title="Visites (~1 par visiteur et par jour)">
                            👁 {visitCount} visite{visitCount > 1 ? 's' : ''}
                        </span>
                    )}
                    <button type="button" className="admin-link-btn" onClick={handleLogout}>
                        Se déconnecter
                    </button>
                </div>
            </header>
            <div className="admin-body">
                <nav className="admin-nav">
                    {sectionOrder.map((key) => (
                        <button
                            key={key}
                            type="button"
                            className={`admin-nav-item ${activeSection === key ? 'admin-nav-item--active' : ''}`}
                            onClick={() => setActiveSection(key)}
                        >
                            {sectionConfigs[key].title}
                        </button>
                    ))}
                </nav>
                <main className="admin-main">
                    {config.kind === 'object' ? (
                        <ObjectEditor
                            key={activeSection}
                            section={activeSection}
                            title={config.title}
                            fields={config.fields}
                            initialValue={initialValue}
                        />
                    ) : (
                        <ListEditor
                            key={activeSection}
                            section={activeSection}
                            title={config.title}
                            fields={config.fields}
                            initialValue={initialValue}
                            summarize={config.summarize}
                        />
                    )}
                </main>
            </div>
        </div>
    );
}
