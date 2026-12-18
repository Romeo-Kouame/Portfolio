'use client';

import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { Icon, type IconName } from '@/components/ui/Icon';
import { fetchAllContent, fetchCounts, fetchMessages, logout, type AllContent, type Counts, type Message } from './adminApi';
import { AdminContents, AdminHome, AdminMore, plural, valueOf } from './AdminViews';
import { FilesPanel } from './FilesPanel';
import ListEditor from './ListEditor';
import { MessagesPanel } from './MessagesPanel';
import ObjectEditor from './ObjectEditor';
import { SecurityPanel } from './SecurityPanel';
import { SECTION_GROUPS, sectionConfigs } from './sectionConfigs';
import type { Entry } from './types';
import { errorText } from './when';
import './admin.css';

// Screens that are not sections of the site.
const SCREENS: Record<string, string> = {
  home: 'Accueil',
  content: 'Contenu',
  more: 'Plus',
  messages: 'Messages',
  files: 'Fichiers',
  security: 'Sécurité',
};

// The phone's four tabs, and the screens each one holds.
const TABS: { key: string; title: string; icon: IconName; holds: string[] }[] = [
  { key: 'home', title: 'Accueil', icon: 'home', holds: ['home'] },
  { key: 'content', title: 'Contenu', icon: 'squaresFour', holds: ['content', ...Object.keys(sectionConfigs)] },
  { key: 'messages', title: 'Messages', icon: 'mail', holds: ['messages'] },
  { key: 'more', title: 'Plus', icon: 'menu', holds: ['more', 'files', 'security'] },
];

const known = (key: string) => key in SCREENS || key in sectionConfigs;

/** The screen named in the address, so a reload or the back button lands where it should. */
function screenFromAddress(): string {
  const key = decodeURIComponent(window.location.hash.slice(1));
  return known(key) ? key : 'home';
}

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

function Help() {
  return (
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
          <code>qr</code>) aux liens du site que vous partagez. Le détail s’affiche sur l’accueil.
        </li>
        <li>Chaque lundi, un bilan arrive dans les issues GitHub du dépôt (étiquette « bilan »).</li>
        <li>
          Un message reçu peut faire sonner votre téléphone : lancez <code>npm run mail:setup</code> et installez l’application ntfy.
        </li>
      </ul>
    </div>
  );
}

export default function AdminDashboard({ twoFactor, onLoggedOut }: { twoFactor: boolean; onLoggedOut: () => void }) {
  const [loaded, setLoaded] = useState<AllContent | null>(null);
  const [error, setError] = useState('');
  const [active, setActive] = useState(screenFromAddress);
  // A project opened from « Ajouter un projet », and whether an entry is open.
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState(false);
  const [listKey, setListKey] = useState(0);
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

  /** Back to the list from an open entry; the unpublished work stays offered. */
  const closeEntry = () => {
    if (!leave()) return;
    setEditing(false);
    setAdding(false);
    setListKey((key) => key + 1);
  };

  const open = (key: string, add = false) => {
    if (key === active && !add) {
      if (editing) closeEntry();
      return;
    }
    if (!leave()) return;
    setActive(key);
    setAdding(add);
    setEditing(add);
    setListKey((n) => n + 1);
    if (key !== active) window.history.pushState({ from: active }, '', `#${key}`);
    window.scrollTo(0, 0);
  };

  // The phone's back gesture walks back through the screens, as in any app.
  useEffect(() => {
    const onPop = () => {
      const key = screenFromAddress();
      if (key === active) return;
      if (dirty && !window.confirm('Vos modifications ne sont pas publiées. Quitter quand même ? Elles resteront proposées à votre retour.')) {
        window.history.pushState(null, '', `#${active}`);
        return;
      }
      setActive(key);
      setAdding(false);
      setEditing(false);
      window.scrollTo(0, 0);
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, [active, dirty]);

  /** Up one level: back through the history when that is where we came from, so it stays short. */
  const goUp = (target: string) => {
    const state = window.history.state as { from?: string } | null;
    if (state?.from === target) window.history.back();
    else open(target);
  };

  const signOut = async () => {
    if (!leave()) return;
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
  const initialValue = config ? valueOf(content, active) : undefined;
  const tab = TABS.find((item) => item.holds.includes(active))?.key;
  const back = editing
    ? { label: config?.title || 'Retour', go: closeEntry }
    : config
      ? { label: 'Contenu', go: () => goUp('content') }
      : active === 'files' || active === 'security'
        ? { label: 'Plus', go: () => goUp('more') }
        : null;
  const navItem = (key: string, title: string, extra?: ReactNode) => (
    <button
      key={key}
      type="button"
      className={`admin-nav-item ${active === key ? 'admin-nav-item--active' : ''}`}
      aria-current={active === key ? 'page' : undefined}
      onClick={() => open(key)}
    >
      {title}
      {extra}
    </button>
  );

  return (
    <div className="admin-shell" data-editing={editing ? '' : undefined}>
      <a className="admin-skip" href="#admin-main">
        Aller au contenu
      </a>
      <header className="admin-header">
        {back ? (
          <button type="button" className="admin-back admin-header--back" onClick={back.go}>
            <Icon name="caretLeft" size={20} />
            {back.label}
          </button>
        ) : null}
        <h1 className={back ? 'admin-brand admin-brand--behind' : 'admin-brand'}>Back-office</h1>
        <div className="admin-header--actions">
          <button type="button" className="admin-tool admin-tool--wide" popoverTarget="admin-help">
            Aide
          </button>
          <a className="admin-tool" href="/" target="_blank" rel="noreferrer" aria-label="Voir le site (nouvel onglet)">
            <Icon name="arrowUpRight" size={18} />
            <span className="admin-tool--label">Voir le site</span>
          </a>
          <button type="button" className="admin-tool admin-tool--wide" onClick={signOut}>
            Se déconnecter
          </button>
        </div>
      </header>
      <Help />
      <div className="admin-body">
        <nav className="admin-nav" aria-label="Sections">
          {navItem('home', 'Accueil')}
          {SECTION_GROUPS.map((group) => (
            <div key={group.title} role="group" aria-labelledby={`admin-nav-${group.title}`}>
              <p className="admin-nav-group" id={`admin-nav-${group.title}`}>
                {group.title}
              </p>
              {group.keys.map((key) => navItem(key, sectionConfigs[key].title))}
            </div>
          ))}
          <div role="group" aria-labelledby="admin-nav-tools">
            <p className="admin-nav-group" id="admin-nav-tools">
              Outils
            </p>
            {navItem('messages', 'Messages', unread > 0 ? <span className="admin-badge">{plural(unread, 'nouveau', 'nouveaux')}</span> : null)}
            {navItem('files', 'Fichiers')}
            {navItem('security', 'Sécurité')}
            <a className="admin-nav-item" href="/api/content/export" download>
              Télécharger une sauvegarde
            </a>
          </div>
        </nav>
        <main className="admin-main" id="admin-main">
          {active === 'home' ? (
            <AdminHome content={content} counts={counts} unread={unread} open={(key) => open(key)} onAdd={() => open('projects', true)} />
          ) : active === 'content' ? (
            <AdminContents content={content} open={(key) => open(key)} />
          ) : active === 'more' ? (
            <AdminMore open={(key) => open(key)} onLogout={signOut} />
          ) : active === 'messages' ? (
            <MessagesPanel messages={messages} error={messagesError} onChange={setMessages} />
          ) : active === 'files' ? (
            <FilesPanel />
          ) : active === 'security' ? (
            <>
              <h2 className="admin-view--title">Sécurité</h2>
              <SecurityPanel twoFactor={twoFactor} onLoggedOut={onLoggedOut} />
            </>
          ) : config.kind === 'object' ? (
            <>
              <ObjectEditor
                key={active}
                section={active}
                config={config}
                initialValue={initialValue as Entry}
                version={version}
                onSaved={onSaved}
                onDirty={setDirty}
              />
              {active === 'header' ? <SharePreview /> : null}
            </>
          ) : (
            <ListEditor
              key={`${active}-${listKey}`}
              section={active}
              config={config}
              initialValue={initialValue as Entry[]}
              version={version}
              onSaved={onSaved}
              onDirty={setDirty}
              startNew={adding}
              onEditing={setEditing}
            />
          )}
        </main>
      </div>
      <nav className="admin-tabbar" aria-label="Onglets">
        {TABS.map((item) => (
          <button
            key={item.key}
            type="button"
            aria-current={tab === item.key ? 'page' : undefined}
            onClick={() => (tab === item.key && active === item.key ? window.scrollTo(0, 0) : open(item.key))}
          >
            <Icon name={item.icon} size={24} />
            {item.title}
            {item.key === 'messages' && unread > 0 ? (
              <span className="admin-tabbar--badge">
                {unread}
                <span className="visually-hidden"> non lu{unread > 1 ? 's' : ''}</span>
              </span>
            ) : null}
          </button>
        ))}
      </nav>
    </div>
  );
}
