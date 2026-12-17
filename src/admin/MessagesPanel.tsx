'use client';

import { useState } from 'react';
import { topicName } from '@/lib/contact';
import { formatPhone, telHref } from '@/lib/format';
import { markRead, removeMessage, type Message } from './adminApi';
import { errorText, when } from './when';

interface Props {
  messages: Message[] | null;
  error: string;
  onChange: (messages: Message[]) => void;
}

/** Every message sent from the contact page, even when its e-mail never arrived. */
export function MessagesPanel({ messages, error, onChange }: Props) {
  const [problem, setProblem] = useState('');
  const list = messages || [];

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
      <p className="admin-field--hint">Les messages du formulaire de contact sont gardés ici, même si l’e-mail n’est pas parti.</p>
      {error || problem ? (
        <p className="admin-editor--error" role="alert">
          {problem || error}
        </p>
      ) : null}
      {!messages && !error ? <p>Chargement…</p> : null}
      {messages && list.length === 0 ? <p>Aucun message pour le moment.</p> : null}
      <div className="admin-list">
        {list.map((message) => (
          <article key={message.id} className={`admin-list-item admin-message ${message.read ? '' : 'admin-message--new'}`}>
            <header>
              <h3>{message.name}</h3>
              <time dateTime={message.at}>{when(message.at)}</time>
            </header>
            <p className="admin-field--hint">
              {[topicName(message.topic, 'fr'), message.lang === 'en' ? 'écrit depuis les pages en anglais' : '', message.read ? '' : 'non lu']
                .filter(Boolean)
                .join(' · ')}
            </p>
            {message.mailed ? null : <p className="admin-gap">L’e-mail d’alerte n’est pas parti pour ce message.</p>}
            <p className="admin-message--text">{message.message}</p>
            <div className="admin-list-item--actions">
              <a
                className="admin-link-btn"
                href={`mailto:${message.email}?subject=${encodeURIComponent(message.lang === 'en' ? 'Your message' : 'Votre message')}`}
              >
                Répondre à {message.email}
              </a>
              {message.phone ? (
                <a className="admin-link-btn" href={telHref(message.phone)}>
                  {formatPhone(message.phone)}
                </a>
              ) : null}
              <button
                type="button"
                className="admin-link-btn"
                onClick={() =>
                  attempt(
                    () => markRead(message.id, !message.read),
                    list.map((item) => (item.id === message.id ? { ...item, read: !item.read } : item)),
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
                    list.filter((item) => item.id !== message.id),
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
