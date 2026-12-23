'use client';

import { useState } from 'react';
import { topicName, whatsappOf, whatsappWith } from '@/lib/contact';
import { formatPhone, telHref } from '@/lib/format';
import { markRead, markReplied, removeMessage, type Message } from './adminApi';
import { errorText, when } from './when';

interface Props {
  messages: Message[] | null;
  error: string;
  onChange: (messages: Message[]) => void;
}

// A spreadsheet cell that starts like a formula is written as text: a message
// typed as "=HYPERLINK(...)" must not run when the file is opened in Excel.
function cell(value: string | boolean | undefined): string {
  const text = value === undefined ? '' : String(value);
  const safe = /^[=+\-@\t\r]/.test(text) ? `'${text}` : text;
  return `"${safe.replace(/"/g, '""')}"`;
}

function downloadCsv(messages: Message[]) {
  const head = ['Date', 'Nom', 'E-mail', 'Téléphone', 'Sujet', 'Langue', 'Lu', 'Répondu', 'E-mail parti', 'Message'];
  const rows = messages.map((m) => [
    m.at,
    m.name,
    m.email,
    m.phone,
    topicName(m.topic, 'fr'),
    m.lang,
    m.read ? 'oui' : 'non',
    m.replied ? 'oui' : 'non',
    m.mailed ? 'oui' : 'non',
    m.message,
  ]);
  // Semicolons and a byte-order mark: what Excel opens correctly in French.
  const csv = '\ufeff' + [head, ...rows].map((row) => row.map(cell).join(';')).join('\r\n');
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = `messages-${new Date().toISOString().slice(0, 10)}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}

/** Every message sent from the contact page, even when its e-mail never arrived. */
export function MessagesPanel({ messages, error, onChange }: Props) {
  const [problem, setProblem] = useState('');
  const [query, setQuery] = useState('');
  const [unreadOnly, setUnreadOnly] = useState(false);
  const [waitingOnly, setWaitingOnly] = useState(false);
  const all = messages || [];
  const needle = query.trim().toLowerCase();
  const list = all.filter(
    (m) =>
      (!unreadOnly || !m.read) &&
      (!waitingOnly || !m.replied) &&
      (!needle || [m.name, m.email, m.phone, m.message].some((field) => (field || '').toLowerCase().includes(needle))),
  );

  const attempt = async (task: () => Promise<void>, next: Message[]) => {
    setProblem('');
    try {
      await task();
      onChange(next);
    } catch (err) {
      setProblem(errorText(err, 'Erreur inattendue.'));
    }
  };

  return (
    <div className="admin-editor">
      <h2>Messages reçus</h2>
      <p className="admin-field--hint">
        Les messages du formulaire de contact sont gardés ici, même si l’e-mail n’est pas parti. Le site promet une réponse sous 48 heures : votre téléphone
        vous rappelle ceux qui attendent depuis un jour.
      </p>
      {error || problem ? (
        <p className="admin-editor--error" role="alert">
          {problem || error}
        </p>
      ) : null}
      {!messages && !error ? <p>Chargement…</p> : null}
      {messages && all.length === 0 ? <p>Aucun message pour le moment.</p> : null}
      {all.length > 0 ? (
        <div className="admin-editor--actions admin-toolbar">
          <label className="admin-field admin-search">
            <span>Rechercher</span>
            <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Nom, e-mail, mot du message…" />
          </label>
          <label className="admin-check">
            <input type="checkbox" checked={unreadOnly} onChange={(event) => setUnreadOnly(event.target.checked)} />
            Non lus seulement
          </label>
          <label className="admin-check">
            <input type="checkbox" checked={waitingOnly} onChange={(event) => setWaitingOnly(event.target.checked)} />
            Sans réponse
          </label>
          <button type="button" className="admin-link-btn" onClick={() => downloadCsv(list)}>
            Exporter en CSV ({list.length})
          </button>
          <span className="admin-field--hint" role="status">
            {list.length === all.length ? `${all.length} message(s)` : `${list.length} sur ${all.length}`}
          </span>
        </div>
      ) : null}
      <div className="admin-list">
        {list.map((message) => (
          <article key={message.id} className={`admin-list-item admin-message ${message.read ? '' : 'admin-message--new'}`}>
            <header>
              <h3>{message.name}</h3>
              <time dateTime={message.at}>{when(message.at)}</time>
            </header>
            <p className="admin-field--hint">
              {[
                topicName(message.topic, 'fr'),
                message.lang === 'en' ? 'écrit depuis les pages en anglais' : '',
                message.read ? '' : 'non lu',
                message.replied ? 'répondu' : '',
              ]
                .filter(Boolean)
                .join(' · ')}
            </p>
            <p className="admin-message--from">
              {message.email}
              {message.phone ? ` · ${formatPhone(message.phone)}` : ''}
            </p>
            {message.mailed ? null : <p className="admin-gap">L’e-mail d’alerte n’est pas parti pour ce message.</p>}
            <p className="admin-message--text">{message.message}</p>
            <div className="admin-list-item--actions">
              <a className="admin-btn" href={`mailto:${message.email}?subject=${encodeURIComponent(message.lang === 'en' ? 'Your message' : 'Votre message')}`}>
                Répondre par e-mail
              </a>
              {whatsappOf(message.phone) ? (
                <a
                  className="admin-btn"
                  href={whatsappWith(
                    whatsappOf(message.phone),
                    message.lang === 'en'
                      ? `Hello ${message.name}, this is Roméo Kouamé. Thank you for your message on my portfolio. `
                      : `Bonjour ${message.name}, c’est Roméo Kouamé. Merci pour votre message sur mon portfolio. `,
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Répondre sur WhatsApp
                </a>
              ) : null}
              {message.phone ? (
                <a className="admin-btn admin-btn--quiet" href={telHref(message.phone)}>
                  Appeler
                </a>
              ) : null}
              <button
                type="button"
                className="admin-btn admin-btn--quiet"
                onClick={() =>
                  attempt(
                    () => markReplied(message.id, !message.replied),
                    all.map((item) => (item.id === message.id ? { ...item, replied: !item.replied, read: item.read || !item.replied } : item)),
                  )
                }
              >
                {message.replied ? 'Marquer comme sans réponse' : 'Marquer comme répondu'}
              </button>
              <button
                type="button"
                className="admin-btn admin-btn--quiet"
                onClick={() =>
                  attempt(
                    () => markRead(message.id, !message.read),
                    all.map((item) => (item.id === message.id ? { ...item, read: !item.read } : item)),
                  )
                }
              >
                {message.read ? 'Marquer comme non lu' : 'Marquer comme lu'}
              </button>
              <button
                type="button"
                className="admin-link-btn admin-link-btn--danger"
                onClick={() => {
                  if (!window.confirm(`Supprimer définitivement le message de ${message.name} ?`)) return;
                  void attempt(
                    () => removeMessage(message.id),
                    all.filter((item) => item.id !== message.id),
                  );
                }}
              >
                Supprimer
              </button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
