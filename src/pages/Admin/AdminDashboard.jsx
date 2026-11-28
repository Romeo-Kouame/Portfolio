import React, { useEffect, useState } from 'react';
import { fetchAllContent, fetchVisitCount, logout } from './adminApi';
import { PROOF_CHECKS, projectGaps, sectionConfigs, sectionOrder } from './sectionConfigs';
import ObjectEditor from './ObjectEditor';
import ListEditor from './ListEditor';
import PasswordEditor from './PasswordEditor';
import './admin.css';

// How much proof each project carries, at a glance: 4/4 is a complete case.
function ProofSummary({ projects }) {
    const list = Array.isArray(projects) ? projects : [];
    if (list.length === 0) return null;
    return (
        <section className="admin-proof" aria-label="Preuves des projets">
            <h2>Preuves des projets</h2>
            <ul>
                {list.map((item) => {
                    const gaps = projectGaps(item);
                    const score = PROOF_CHECKS - gaps.length;
                    return (
                        <li key={item.id} className={score === PROOF_CHECKS ? 'is-complete' : undefined} title={gaps.length ? `Manque : ${gaps.join(', ')}` : 'Complet'}>
                            <span>{String(item.projectName || '').split(' — ')[0]}</span>
                            <strong>
                                {score}/{PROOF_CHECKS}
                            </strong>
                        </li>
                    );
                })}
            </ul>
        </section>
    );
}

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

    const PASSWORD_TAB = 'password';
    const config = sectionConfigs[activeSection];
    const initialValue = config && content[activeSection] !== null && content[activeSection] !== undefined
        ? content[activeSection]
        : config && config.fallback;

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
                    <button
                        type="button"
                        className={`admin-nav-item ${activeSection === PASSWORD_TAB ? 'admin-nav-item--active' : ''}`}
                        onClick={() => setActiveSection(PASSWORD_TAB)}
                    >
                        Mot de passe
                    </button>
                </nav>
                <main className="admin-main">
                    {activeSection === 'projects' && <ProofSummary projects={content.projects || sectionConfigs.projects.fallback} />}
                    {activeSection === PASSWORD_TAB ? (
                        <PasswordEditor />
                    ) : config.kind === 'object' ? (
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
                            fallback={config.importDefaults ? config.fallback : undefined}
                        />
                    )}
                </main>
            </div>
        </div>
    );
}
