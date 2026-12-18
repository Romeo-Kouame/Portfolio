'use client';

import { Icon } from '@/components/ui/Icon';
import { type Source, SOURCE_NAMES } from '@/lib/sources';
import type { Counts } from './adminApi';
import { missingAlt, missingEnglish } from './checks';
import { projectGaps, SECTION_GROUPS, sectionConfigs } from './sectionConfigs';
import type { Entry } from './types';

export const plural = (n: number, word: string, many = `${word}s`) => `${n} ${n > 1 ? many : word}`;

/** What a section holds now: what was published, or the code's defaults before anything was. */
export function valueOf(content: Record<string, unknown>, key: string): unknown {
  const saved = content[key];
  return saved !== null && saved !== undefined ? saved : sectionConfigs[key]?.fallback;
}

const listOf = (content: Record<string, unknown>, key: string): Entry[] => {
  const value = valueOf(content, key);
  return Array.isArray(value) ? (value as Entry[]) : [];
};

const entriesOf = (content: Record<string, unknown>, key: string): Entry[] =>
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

/** The first screen: who came, what arrived, what is left to write. */
export function AdminHome({
  content,
  counts,
  unread,
  open,
  onAdd,
}: Go & { content: Record<string, unknown>; counts: Counts | null; unread: number; onAdd: () => void }) {
  const projects = listOf(content, 'projects').filter((item) => !item.archived);
  const incomplete = projects.filter((item) => projectGaps(item).length > 0);
  const untranslated = Object.keys(sectionConfigs)
    .map((key) => ({ key, count: entriesOf(content, key).filter((entry) => missingEnglish(sectionConfigs[key].fields, entry).length > 0).length }))
    .filter((section) => section.count > 0);
  const undescribed = projects.reduce((sum, item) => sum + missingAlt(sectionConfigs.projects.fields, item), 0);
  const empty = Object.keys(sectionConfigs).filter((key) => sectionConfigs[key].kind === 'list' && listOf(content, key).length === 0);
  const sources = counts
    ? Object.entries(counts.sources)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 4)
    : [];

  const todo: { key: string; title: string; note: string; to: string }[] = [
    ...(incomplete.length > 0
      ? [
          {
            key: 'projects',
            title: plural(incomplete.length, 'fiche projet incomplète', 'fiches projets incomplètes'),
            note: incomplete
              .slice(0, 3)
              .map((item) => String(item.projectName || '').split(' — ')[0])
              .join(', ')
              .concat(incomplete.length > 3 ? ` et ${incomplete.length - 3} autre${incomplete.length > 4 ? 's' : ''}` : ''),
            to: 'projects',
          },
        ]
      : []),
    ...(undescribed > 0
      ? [
          {
            key: 'alt',
            title: plural(undescribed, 'capture sans description', 'captures sans description'),
            note: 'Pour qui ne voit pas l’image',
            to: 'projects',
          },
        ]
      : []),
    ...untranslated.map((section) => ({
      key: `en-${section.key}`,
      title: `${sectionConfigs[section.key].title} : anglais manquant`,
      note: sectionConfigs[section.key].kind === 'list' ? plural(section.count, 'entrée') : 'Les pages anglaises montrent le français',
      to: section.key,
    })),
    ...(empty.length > 0 ? [{ key: 'empty', title: 'Sections vides', note: empty.map((key) => sectionConfigs[key].title).join(', '), to: 'content' }] : []),
  ];

  return (
    <div className="admin-view">
      <h2 className="admin-view--title">Accueil</h2>

      {counts ? (
        <section className="admin-stats" aria-label="Fréquentation">
          <dl>
            <div>
              <dt>Visites</dt>
              <dd>{counts.visitCount.toLocaleString('fr-FR')}</dd>
            </div>
            <div>
              <dt>CV téléchargés</dt>
              <dd>{counts.cvCount.toLocaleString('fr-FR')}</dd>
            </div>
          </dl>
          {sources.length > 0 ? (
            <p className="admin-field--hint">
              D’où elles viennent : {sources.map(([source, n]) => `${SOURCE_NAMES[source as Source] || source} ${n}`).join(', ')}. Une visite par personne et
              par demi-journée.
            </p>
          ) : null}
        </section>
      ) : null}

      {unread > 0 ? (
        <button type="button" className="admin-alert" onClick={() => open('messages')}>
          <span className="admin-alert--icon">
            <Icon name="mail" size={22} />
          </span>
          <span className="admin-alert--text">
            <strong>{plural(unread, 'nouveau message', 'nouveaux messages')}</strong>
            <span>À lire dans Messages</span>
          </span>
          <Icon name="caretRight" size={20} />
        </button>
      ) : null}

      <section className="admin-block" aria-labelledby="admin-todo">
        <h3 id="admin-todo">À compléter</h3>
        {todo.length > 0 ? (
          <ul className="admin-rows">
            {todo.map((item) => (
              <li key={item.key}>
                <button type="button" className="admin-rowbtn" onClick={() => open(item.to)}>
                  <span className="admin-rowbtn--text">
                    <strong>{item.title}</strong>
                    {item.note ? <span>{item.note}</span> : null}
                  </span>
                  <Icon name="caretRight" size={18} />
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="admin-editor--success">Tout est rempli, en français et en anglais.</p>
        )}
      </section>

      <section className="admin-block" aria-labelledby="admin-shortcuts">
        <h3 id="admin-shortcuts">Raccourcis</h3>
        <div className="admin-shortcuts">
          <button type="button" onClick={onAdd}>
            <Icon name="plus" size={22} />
            Ajouter un projet
          </button>
          <a href="/" target="_blank" rel="noreferrer">
            <Icon name="arrowUpRight" size={22} />
            Voir le site
          </a>
          <a href="/api/content/export" download>
            <Icon name="download" size={22} />
            Télécharger une sauvegarde
          </a>
        </div>
      </section>
    </div>
  );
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
