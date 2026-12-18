'use client';

import { useState } from 'react';
import AdminField from './AdminField';
import { linksOf, missingAlt, missingEnglish, missingPicture } from './checks';
import { DraftFound } from './DraftFound';
import { History } from './History';
import { LinkCheck } from './LinkCheck';
import { dropLocalDraft, readLocalDraft } from './localDraft';
import type { Entry, FieldConfig, SectionConfig } from './types';
import { PreviewButtons, StatusLine, usePublish, type EditorLink } from './usePublish';
import { useUnsaved } from './useUnsaved';

function emptyEntryFor(fields: FieldConfig[]): Entry {
  const entry: Entry = {};
  for (const field of fields) {
    if (field.type === 'bilingual-text' || field.type === 'bilingual-textarea') entry[field.key] = { fr: '', en: '' };
    else if (field.type === 'tags' || field.type === 'gallery') entry[field.key] = [];
    else if (field.type === 'checkbox') entry[field.key] = false;
    else entry[field.key] = '';
  }
  return entry;
}

function nextId(items: Entry[]): number {
  return items.reduce((max, item) => Math.max(max, Number(item.id) || 0), 0) + 1;
}

function EntryForm({ fields, entry, onChange }: { fields: FieldConfig[]; entry: Entry; onChange: (key: string, value: unknown) => void }) {
  return (
    <>
      {fields.map((field) => (
        <AdminField key={field.key} field={field} value={entry[field.key]} onChange={(v) => onChange(field.key, v)} />
      ))}
    </>
  );
}

/** The entry being written: an existing one (id) or a new one. */
interface Work {
  id: number | null;
  entry: Entry;
}

// A short list is read at a glance; a longer one gets a search box.
const SEARCH_FROM = 7;

const plain = (text: string) => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

interface Props extends EditorLink {
  section: string;
  config: SectionConfig;
  initialValue: Entry[];
}

export default function ListEditor({ section, config, initialValue, version, onSaved, onDirty }: Props) {
  const { fields, summarize } = config;
  const [items, setItems] = useState<Entry[]>(initialValue || []);
  const [work, setWork] = useState<Work | null>(null);
  const [touched, setTouched] = useState(false);
  const [query, setQuery] = useState('');
  const [found, setFound] = useState(() => readLocalDraft<Work>(section));
  const { status, error, publish, preview } = usePublish(section, { version, onSaved });
  useUnsaved(section, touched ? work : null, onDirty);

  const label = (item: Entry) => (summarize ? summarize(item) : String(item.id));
  const pathFor = (item?: Entry) => (typeof config.previewPath === 'function' ? config.previewPath(item) : config.previewPath || '/');

  const persist = async (nextItems: Entry[]) => {
    if (await publish(nextItems)) {
      setItems(nextItems);
      return true;
    }
    return false;
  };

  const start = (next: Work | null, changed = false) => {
    if (touched && !window.confirm('Abandonner les modifications non publiées ?')) return;
    if (touched) dropLocalDraft(section);
    setWork(next);
    setTouched(changed);
  };
  const edit = (key: string, value: unknown) => {
    setWork((prev) => (prev ? { ...prev, entry: { ...prev.entry, [key]: value } } : prev));
    setTouched(true);
    setFound(null);
  };

  /** The whole list, with the entry being written in its place. */
  const withWork = (): Entry[] => {
    if (!work) return items;
    if (work.id === null) return [...items, { ...work.entry, id: nextId(items) }];
    return items.map((it) => (it.id === work.id ? work.entry : it));
  };

  const saveWork = async () => {
    if (await persist(withWork())) {
      setWork(null);
      setTouched(false);
    }
  };

  const duplicate = (item: Entry) => {
    const copy: Entry = { ...(JSON.parse(JSON.stringify(item)) as Entry), featured: false };
    delete copy.id;
    if (typeof copy.projectName === 'string') {
      const [name, ...rest] = copy.projectName.split(' — ');
      copy.projectName = [`${name} (copie)`, ...rest].join(' — ');
    }
    start({ id: null, entry: copy }, true);
  };

  const removeItem = async (id: number | undefined) => {
    if (!window.confirm('Supprimer cette entrée ? Elle restera récupérable dans l’historique.')) return;
    await persist(items.filter((it) => it.id !== id));
  };

  const moveItem = async (index: number, direction: number) => {
    const target = index + direction;
    if (target < 0 || target >= items.length) return;
    const next = [...items];
    [next[index], next[target]] = [next[target], next[index]];
    await persist(next);
  };

  // Entries added to the code defaults after the database was filled don't
  // show up on the site until imported here.
  const key = (item: Entry) =>
    String(item.projectName || item.name || label(item))
      .trim()
      .toLowerCase();
  const existing = new Set(items.map(key));
  const missingDefaults =
    config.importDefaults && Array.isArray(config.fallback) && config.fallback !== initialValue
      ? (config.fallback as Entry[]).filter((item) => !existing.has(key(item)))
      : [];

  const importMissing = async () => {
    let id = nextId(items);
    await persist([...missingDefaults.map((item) => ({ ...item, id: id++ })), ...items]);
  };

  const searching = plain(query.trim());
  const shown = items.map((item, index) => ({ item, index })).filter(({ item }) => !searching || plain(JSON.stringify(item)).includes(searching));
  const links = linksOf(items);
  const saving = status === 'saving';

  const form = work ? (
    <>
      {config.preview ? config.preview(work.entry) : null}
      <EntryForm fields={fields} entry={work.entry} onChange={edit} />
      <div className="admin-editor--actions admin-editor--sticky">
        <button type="button" className="admin-btn" onClick={saveWork} disabled={saving} data-publish="" aria-keyshortcuts="Control+S Meta+S">
          {work.id === null ? 'Ajouter et publier' : 'Publier'}
        </button>
        <PreviewButtons onPreview={(size) => preview(withWork(), pathFor(work.entry), size)} disabled={status === 'previewing'} />
        <button type="button" className="admin-link-btn" onClick={() => start(null)}>
          Annuler
        </button>
        {touched && status === 'idle' ? <span className="admin-field--hint">Modifications non publiées</span> : null}
        <StatusLine status={status} error={error} />
      </div>
    </>
  ) : null;

  return (
    <div className="admin-editor">
      <h2>{config.title}</h2>
      {config.intro ? <p className="admin-field--hint">{config.intro}</p> : null}

      {found && !work ? (
        <DraftFound
          at={found.at}
          what={label(found.value.entry) || 'nouvelle entrée'}
          onTake={() => {
            const gone = found.value.id !== null && !items.some((it) => it.id === found.value.id);
            start({ id: gone ? null : found.value.id, entry: found.value.entry }, true);
            setFound(null);
          }}
          onDrop={() => {
            dropLocalDraft(section);
            setFound(null);
          }}
        />
      ) : null}

      {missingDefaults.length > 0 ? (
        <div className="admin-list-item admin-list-item--new">
          <p className="admin-field--hint">
            {missingDefaults.length} entrée(s) présente(s) dans le code mais pas encore en ligne : <strong>{missingDefaults.map(label).join(', ')}</strong>
          </p>
          <div className="admin-editor--actions">
            <button type="button" className="admin-btn" onClick={importMissing} disabled={saving}>
              Importer
            </button>
          </div>
        </div>
      ) : null}

      {items.length >= SEARCH_FROM ? (
        <label className="admin-field">
          <span>Chercher</span>
          <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Un nom, une technologie…" />
        </label>
      ) : null}

      <div className="admin-list">
        {shown.map(({ item, index }) => {
          const english = missingEnglish(fields, item);
          const alts = missingAlt(fields, item);
          return (
            <div className="admin-list-item" key={String(item.id)}>
              {work && work.id === item.id ? (
                form
              ) : (
                <>
                  <div className="admin-list-item--summary">{label(item)}</div>
                  {english.length > 0 ? <p className="admin-gap">Anglais manquant : {english.join(', ')}</p> : null}
                  {alts > 0 ? <p className="admin-gap">{alts} image(s) sans description pour les non-voyants</p> : null}
                  {missingPicture(fields, item) ? (
                    <p className="admin-gap">Aucune capture : la carte et l’aperçu des liens partagés montreront un dessin à la place.</p>
                  ) : null}
                  <div className="admin-list-item--actions">
                    <button
                      type="button"
                      className="admin-icon-btn"
                      onClick={() => moveItem(index, -1)}
                      disabled={index === 0 || saving || Boolean(searching)}
                      aria-label={`Monter ${label(item)}`}
                    >
                      ↑
                    </button>
                    <button
                      type="button"
                      className="admin-icon-btn"
                      onClick={() => moveItem(index, 1)}
                      disabled={index === items.length - 1 || saving || Boolean(searching)}
                      aria-label={`Descendre ${label(item)}`}
                    >
                      ↓
                    </button>
                    <button type="button" className="admin-link-btn" onClick={() => start({ id: Number(item.id), entry: { ...item } })}>
                      Modifier
                    </button>
                    <button type="button" className="admin-link-btn" onClick={() => duplicate(item)}>
                      Dupliquer
                    </button>
                    <button type="button" className="admin-link-btn admin-link-btn--danger" onClick={() => removeItem(item.id)} disabled={saving}>
                      Supprimer
                    </button>
                  </div>
                </>
              )}
            </div>
          );
        })}
        {items.length === 0 ? <p className="admin-field--hint">Aucune entrée pour le moment.</p> : null}
        {items.length > 0 && shown.length === 0 ? <p className="admin-field--hint">Rien ne correspond à cette recherche.</p> : null}
      </div>

      {work && work.id === null ? (
        <div className="admin-list-item admin-list-item--new">{form}</div>
      ) : (
        <button type="button" className="admin-btn admin-btn--add" onClick={() => start({ id: null, entry: emptyEntryFor(fields) })}>
          + Ajouter
        </button>
      )}

      {work ? null : (
        <div className="admin-editor--actions">
          <StatusLine status={status} error={error} />
        </div>
      )}
      {links.length > 0 ? <LinkCheck urls={links} /> : null}
      <History
        section={section}
        config={config}
        current={items}
        onRestored={(data, next) => {
          setItems(Array.isArray(data) ? (data as Entry[]) : []);
          setWork(null);
          setTouched(false);
          onSaved(data, next);
        }}
      />
    </div>
  );
}
