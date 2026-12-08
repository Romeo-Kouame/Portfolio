'use client';

import { useEffect, useState } from 'react';
import { fetchAllContent, fetchVisitCount, logout } from './adminApi';
import ListEditor from './ListEditor';
import ObjectEditor from './ObjectEditor';
import PasswordEditor from './PasswordEditor';
import { PROJECT_CHECKS, projectGaps, sectionConfigs, sectionOrder } from './sectionConfigs';
import type { Entry } from './types';
import './admin.css';

const PASSWORD_TAB = 'password';

// How complete each project page is, at a glance: 5/5 tells the whole story.
function ProjectSummary({ projects }: { projects: Entry[] }) {
  if (projects.length === 0) return null;
  return (
    <section className="admin-proof" aria-label="Fiches projets">
      <h2>Fiches projets</h2>
      <ul>
        {projects.map((item) => {
          const gaps = projectGaps(item);
          const score = PROJECT_CHECKS.length - gaps.length;
          return (
            <li key={String(item.id)} className={gaps.length === 0 ? 'is-complete' : undefined} title={gaps.length ? `Manque : ${gaps.join(', ')}` : 'Complet'}>
              <span>{String(item.projectName || '').split(' — ')[0]}</span>
              <strong>
                {score}/{PROJECT_CHECKS.length}
              </strong>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export default function AdminDashboard({ onLoggedOut }: { onLoggedOut: () => void }) {
  const [content, setContent] = useState<Record<string, unknown> | null>(null);
  const [error, setError] = useState('');
  const [active, setActive] = useState(sectionOrder[0]);
  const [visitCount, setVisitCount] = useState<number | null>(null);

  useEffect(() => {
    fetchAllContent()
      .then(setContent)
      .catch((err: unknown) => setError(err instanceof Error ? err.message : 'Impossible de charger le contenu.'));
    fetchVisitCount().then(setVisitCount);
  }, []);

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
        <p>Chargement…</p>
      </div>
    );
  }

  const config = sectionConfigs[active];
  const saved = content[active];
  const initialValue = saved !== null && saved !== undefined ? saved : config?.fallback;
  const projects = (Array.isArray(content.projects) ? content.projects : sectionConfigs.projects.fallback) as Entry[];

  return (
    <div className="admin-shell">
      <header className="admin-header">
        <h1>Back-office — Roméo Kouamé</h1>
        <div className="admin-header--actions">
          {visitCount !== null ? (
            <span className="admin-visit-count" title="Visites (environ une par visiteur et par jour)">
              {visitCount} visite{visitCount > 1 ? 's' : ''}
            </span>
          ) : null}
          <a className="admin-link-btn" href="/" target="_blank" rel="noreferrer">
            Voir le site
          </a>
          <button
            type="button"
            className="admin-link-btn"
            onClick={async () => {
              await logout();
              onLoggedOut();
            }}
          >
            Se déconnecter
          </button>
        </div>
      </header>
      <div className="admin-body">
        <nav className="admin-nav" aria-label="Sections">
          {sectionOrder.map((key) => (
            <button
              key={key}
              type="button"
              className={`admin-nav-item ${active === key ? 'admin-nav-item--active' : ''}`}
              aria-current={active === key ? 'page' : undefined}
              onClick={() => setActive(key)}
            >
              {sectionConfigs[key].title}
            </button>
          ))}
          <button type="button" className={`admin-nav-item ${active === PASSWORD_TAB ? 'admin-nav-item--active' : ''}`} onClick={() => setActive(PASSWORD_TAB)}>
            Mot de passe
          </button>
        </nav>
        <main className="admin-main">
          {active === 'projects' ? <ProjectSummary projects={projects} /> : null}
          {active === PASSWORD_TAB ? (
            <PasswordEditor />
          ) : config.kind === 'object' ? (
            <ObjectEditor key={active} section={active} config={config} initialValue={initialValue as Entry} />
          ) : (
            <ListEditor key={active} section={active} config={config} initialValue={initialValue as Entry[]} />
          )}
        </main>
      </div>
    </div>
  );
}
