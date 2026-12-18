'use client';

import { Icon } from '@/components/ui/Icon';
import { projectGaps, SECTION_GROUPS, sectionConfigs } from './sectionConfigs';
import type { Entry } from './types';

export const plural = (n: number, word: string, many = `${word}s`) => `${n} ${n > 1 ? many : word}`;

/** What a section holds now: what was published, or the code's defaults before anything was. */
export function valueOf(content: Record<string, unknown>, key: string): unknown {
  const saved = content[key];
  return saved !== null && saved !== undefined ? saved : sectionConfigs[key]?.fallback;
}

export const listOf = (content: Record<string, unknown>, key: string): Entry[] => {
  const value = valueOf(content, key);
  return Array.isArray(value) ? (value as Entry[]) : [];
};

export const entriesOf = (content: Record<string, unknown>, key: string): Entry[] =>
  sectionConfigs[key].kind === 'list' ? listOf(content, key) : [(valueOf(content, key) || {}) as Entry];

/** The few words under a section's name: how many entries, and what is left to do. */
function sectionNote(content: Record<string, unknown>, key: string): { text: string; todo: boolean } {
  if (sectionConfigs[key].kind === 'object') {
    if (key !== 'header') return { text: '', todo: false };
    const status = (valueOf(content, key) as Entry | undefined)?.availabilityStatus;
    return { text: status === 'available' ? 'Disponible' : status === 'busy' ? 'Non disponible' : '', todo: false };
  }
  const items = listOf(content, key);
  if (items.length === 0) return { text: 'Vide', todo: true };
  if (key === 'projects') {
    const open = items.filter((item) => !item.archived && projectGaps(item).length > 0).length;
    if (open > 0) return { text: `${open} à compléter sur ${items.length}`, todo: true };
  }
  return { text: String(items.length), todo: false };
}

interface Go {
  open: (key: string) => void;
}

/** Every section of the site, by theme: the phone's way into the forms. */
export function AdminContents({ content, open }: Go & { content: Record<string, unknown> }) {
  return (
    <div className="admin-view">
      <h2 className="admin-view--title">Contenu</h2>
      {SECTION_GROUPS.map((group) => (
        <section className="admin-block" key={group.title} aria-labelledby={`admin-group-${group.title}`}>
          <h3 id={`admin-group-${group.title}`}>{group.title}</h3>
          <ul className="admin-rows">
            {group.keys.map((key) => {
              const note = sectionNote(content, key);
              return (
                <li key={key}>
                  <button type="button" className="admin-rowbtn" onClick={() => open(key)}>
                    <span className="admin-rowbtn--text">
                      <strong>{sectionConfigs[key].title}</strong>
                    </span>
                    {note.text ? <span className={note.todo ? 'admin-rowbtn--todo' : 'admin-rowbtn--meta'}>{note.text}</span> : null}
                    <Icon name="caretRight" size={18} />
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}

/** What is not content: files, backup, security, help, leaving. */
export function AdminMore({ open, onLogout }: Go & { onLogout: () => void }) {
  return (
    <div className="admin-view">
      <h2 className="admin-view--title">Plus</h2>
      <section className="admin-block" aria-labelledby="admin-more-site">
        <h3 id="admin-more-site">Site</h3>
        <ul className="admin-rows">
          <li>
            <a className="admin-rowbtn" href="/" target="_blank" rel="noreferrer">
              <span className="admin-rowbtn--text">
                <strong>Voir le site</strong>
              </span>
              <Icon name="arrowUpRight" size={18} />
            </a>
          </li>
          <li>
            <button type="button" className="admin-rowbtn" onClick={() => open('files')}>
              <span className="admin-rowbtn--text">
                <strong>Fichiers</strong>
                <span>Images et PDF envoyés</span>
              </span>
              <Icon name="caretRight" size={18} />
            </button>
          </li>
          <li>
            <a className="admin-rowbtn" href="/api/content/export" download>
              <span className="admin-rowbtn--text">
                <strong>Télécharger une sauvegarde</strong>
                <span>Tout le contenu, en un fichier</span>
              </span>
              <Icon name="download" size={18} />
            </a>
          </li>
        </ul>
      </section>
      <section className="admin-block" aria-labelledby="admin-more-account">
        <h3 id="admin-more-account">Compte</h3>
        <ul className="admin-rows">
          <li>
            <button type="button" className="admin-rowbtn" onClick={() => open('security')}>
              <span className="admin-rowbtn--text">
                <strong>Sécurité</strong>
                <span>Mot de passe, appareils, journal</span>
              </span>
              <Icon name="caretRight" size={18} />
            </button>
          </li>
          <li>
            <button type="button" className="admin-rowbtn" popoverTarget="admin-help">
              <span className="admin-rowbtn--text">
                <strong>Aide rapide</strong>
                <span>Raccourcis, liens courts, notifications</span>
              </span>
            </button>
          </li>
        </ul>
      </section>
      <button type="button" className="admin-leave" onClick={onLogout}>
        Se déconnecter
      </button>
    </div>
  );
}
