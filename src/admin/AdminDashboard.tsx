'use client';

import { useCallback, useEffect, useState } from 'react';
import { type Source, SOURCE_NAMES } from '@/lib/sources';
import { fetchAllContent, fetchCounts, fetchMessages, logout, type AllContent, type Counts, type Message } from './adminApi';
import { FilesPanel } from './FilesPanel';
import ListEditor from './ListEditor';
import { MessagesPanel } from './MessagesPanel';
import ObjectEditor from './ObjectEditor';
import { SecurityPanel } from './SecurityPanel';
import { PROJECT_CHECKS, projectGaps, sectionConfigs, sectionOrder } from './sectionConfigs';
import type { Entry } from './types';
import { errorText } from './when';
import './admin.css';

// Tabs that are not sections of the site.
const TOOLS = [
  { key: 'messages', title: 'Messages' },
  { key: 'files', title: 'Fichiers' },
  { key: 'security', title: 'Sécurité' },
];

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

const plural = (n: number, word: string) => `${n} ${word}${n > 1 ? 's' : ''}`;

/** What a link to the site shows once pasted in WhatsApp or LinkedIn, drawn from the published profile. */
function SharePreview() {
  return (
    <details className="admin-share">
      <summary>Aperçu d’un lien partagé</summary>
      <p className="admin-hint">L’image qui accompagne un lien vers le site. Elle reprend la photo et le titre publiés : enregistrez avant de la regarder.</p>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/og?lang=fr&v=2" alt="Image de partage du site, en français" width={600} height={315} loading="lazy" />
    </details>
  );
}

export default function AdminDashboard({ twoFactor, onLoggedOut }: { twoFactor: boolean; onLoggedOut: () => void }) {
  const [loaded, setLoaded] = useState<AllContent | null>(null);
  const [error, setError] = useState('');
  const [active, setActive] = useState(sectionOrder[0]);
  const [counts, setCounts] = useState<Counts | null>(null);
  const [messages, setMessages] = useState<Message[] | null>(null);
  const [messagesError, setMessagesError] = useState('');
  const [dirty, setDirty] = useState(false);

  useEffect(() => {
    fetchAllContent()
      .then(setLoaded)
      .catch((err: unknown) => setError(errorText(err, 'Impossible de charger le contenu.')));
    fetchCounts().then(setCounts);
    fetchMessages()
      .then(setMessages)
      .catch((err: unknown) => setMessagesError(errorText(err, 'Messages indisponibles.')));
  }, []);

  // Ctrl+S (⌘S on a Mac) publishes the section being edited, as it would save a document.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (!(event.ctrlKey || event.metaKey) || event.key.toLowerCase() !== 's' || event.shiftKey || event.altKey) return;
      event.preventDefault();
      const button = document.querySelector<HTMLButtonElement>('[data-publish]:not(:disabled)');
      button?.click();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // Left alone for half an hour, the admin closes itself: a forgotten tab on a shared
  // computer must not stay open. Unpublished edits are kept and offered again on return.
  useEffect(() => {
    const IDLE_MS = 30 * 60 * 1000;
    let last = Date.now();
    const seen = () => {
      last = Date.now();
    };
    const events = ['pointerdown', 'keydown', 'wheel', 'touchstart'] as const;
    events.forEach((name) => window.addEventListener(name, seen, { passive: true }));
    const check = window.setInterval(() => {
      if (Date.now() - last < IDLE_MS) return;
      window.clearInterval(check);
      void logout().finally(onLoggedOut);
    }, 60 * 1000);
    return () => {
      window.clearInterval(check);
      events.forEach((name) => window.removeEventListener(name, seen));
    };
  }, [onLoggedOut]);

  // Coming back to a tab must show what was just published, not what was loaded first.
  const onSaved = useCallback(
    (data: unknown, version: string) =>
      setLoaded((prev) => (prev ? { data: { ...prev.data, [active]: data }, versions: { ...prev.versions, [active]: version } } : prev)),
    [active],
  );

  const leave = () => !dirty || window.confirm('Vos modifications ne sont pas publiées. Quitter quand même ? Elles resteront proposées à votre retour.');
  const open = (key: string) => {
    if (key !== active && leave()) setActive(key);
  };

  if (error) {
    return (
      <div className="admin-shell">
        <p className="admin-editor--error">{error}</p>
      </div>
    );
  }
  if (!loaded) {
    return (
      <div className="admin-shell">
        <p>Chargement…</p>
      </div>
    );
  }

  const content = loaded.data;
  const version = loaded.versions[active] || '';
  const unread = (messages || []).filter((message) => !message.read).length;
  const config = sectionConfigs[active];
  const saved = content[active];
  const initialValue = saved !== null && saved !== undefined ? saved : config?.fallback;
  const projects = (Array.isArray(content.projects) ? content.projects : sectionConfigs.projects.fallback) as Entry[];

  return (
    <div className="admin-shell">
      <header className="admin-header">
        <h1>Back-office — Roméo Kouamé</h1>
        <div className="admin-header--actions">
          {counts ? (
            <span
              className="admin-visit-count"
              title={[
                'Environ une visite et un téléchargement comptés par personne et par demi-journée.',
                ...Object.entries(counts.sources)
                  .sort((a, b) => b[1] - a[1])
                  .map(([source, n]) => `${SOURCE_NAMES[source as Source] || source} : ${n}`),
              ].join('\n')}
            >
              {plural(counts.visitCount, 'visite')}, {plural(counts.cvCount, 'CV téléchargé')}
            </span>
          ) : null}
          <button type="button" className="admin-link-btn" popoverTarget="admin-help">
            Aide
          </button>
          <div id="admin-help" className="admin-help" popover="auto" role="dialog" aria-labelledby="admin-help-title">
            <h2 id="admin-help-title">Aide rapide</h2>
            <ul>
              <li>
                <kbd>Ctrl</kbd> + <kbd>S</kbd> publie la section ouverte. Ce qui n’est pas publié reste proposé à votre retour.
              </li>
              <li>Les images envoyées sont allégées toutes seules : WebP, 2 400 px au plus, sans position GPS.</li>
              <li>Après 30 minutes sans geste, l’admin se déconnecte. Vos brouillons sont gardés.</li>
              <li>
                Liens courts à donner : <code>/wa</code>, <code>/github</code>, <code>/linkedin</code>, <code>/cv</code>. Ils suivent ce qui est saisi ici.
              </li>
              <li>
                Pour savoir d’où viennent les visites, ajoutez <code>?ref=linkedin</code> (ou <code>cv</code>, <code>whatsapp</code>, <code>mail</code>,{' '}
                <code>qr</code>) aux liens du site que vous partagez. Le détail s’affiche en survolant le compteur de visites.
              </li>
              <li>Chaque lundi, un bilan arrive dans les issues GitHub du dépôt (étiquette « bilan »).</li>
              <li>
                Un message reçu peut faire sonner votre téléphone : lancez <code>npm run mail:setup</code> et installez l’application ntfy.
              </li>
            </ul>
          </div>
          <a className="admin-link-btn" href="/api/content/export" download>
            Télécharger une sauvegarde
          </a>
          <a className="admin-link-btn" href="/" target="_blank" rel="noreferrer">
            Voir le site
          </a>
          <button
            type="button"
            className="admin-link-btn"
            onClick={async () => {
              if (!leave()) return;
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
              onClick={() => open(key)}
            >
              {sectionConfigs[key].title}
            </button>
          ))}
          {TOOLS.map((tool, i) => (
            <button
              key={tool.key}
              type="button"
              className={`admin-nav-item ${i === 0 ? 'admin-nav-item--first' : ''} ${active === tool.key ? 'admin-nav-item--active' : ''}`}
              aria-current={active === tool.key ? 'page' : undefined}
              onClick={() => open(tool.key)}
            >
              {tool.title}
              {tool.key === 'messages' && unread > 0 ? <span className="admin-badge">{plural(unread, 'nouveau').replace('nouveaus', 'nouveaux')}</span> : null}
            </button>
          ))}
        </nav>
        <main className="admin-main">
          {active === 'projects' ? <ProjectSummary projects={projects} /> : null}
          {active === 'header' ? <SharePreview /> : null}
          {active === 'messages' ? (
            <MessagesPanel messages={messages} error={messagesError} onChange={setMessages} />
          ) : active === 'files' ? (
            <FilesPanel />
          ) : active === 'security' ? (
            <SecurityPanel twoFactor={twoFactor} onLoggedOut={onLoggedOut} />
          ) : config.kind === 'object' ? (
            <ObjectEditor
              key={active}
              section={active}
              config={config}
              initialValue={initialValue as Entry}
              version={version}
              onSaved={onSaved}
              onDirty={setDirty}
            />
          ) : (
            <ListEditor
              key={active}
              section={active}
              config={config}
              initialValue={initialValue as Entry[]}
              version={version}
              onSaved={onSaved}
              onDirty={setDirty}
            />
          )}
        </main>
      </div>
    </div>
  );
}
