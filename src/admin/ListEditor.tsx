'use client';

import { useState } from 'react';
import AdminField from './AdminField';
import { History } from './History';
import type { Entry, FieldConfig, SectionConfig } from './types';
import { StatusLine, usePublish } from './usePublish';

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

interface Props {
  section: string;
  config: SectionConfig;
  initialValue: Entry[];
}

export default function ListEditor({ section, config, initialValue }: Props) {
  const { fields, summarize } = config;
  const [items, setItems] = useState<Entry[]>(initialValue || []);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [draft, setDraft] = useState<Entry | null>(null);
  const [adding, setAdding] = useState(false);
  const [newEntry, setNewEntry] = useState<Entry>(() => emptyEntryFor(fields));
  const { status, error, publish, preview } = usePublish(section);

  const label = (item: Entry) => (summarize ? summarize(item) : String(item.id));
  const pathFor = (item?: Entry) => (typeof config.previewPath === 'function' ? config.previewPath(item) : config.previewPath || '/');

  const persist = async (nextItems: Entry[]) => {
    if (await publish(nextItems)) {
      setItems(nextItems);
      return true;
    }
    return false;
  };

  const withDraft = () => items.map((it) => (it.id === editingId && draft ? draft : it));

  const saveEdit = async () => {
    if (await persist(withDraft())) {
      setEditingId(null);
      setDraft(null);
    }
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

  const addNew = async () => {
    if (await persist([...items, { ...newEntry, id: nextId(items) }])) {
      setAdding(false);
      setNewEntry(emptyEntryFor(fields));
    }
  };

  return (
    <div className="admin-editor">
      <h2>{config.title}</h2>
      {config.intro ? <p className="admin-field--hint">{config.intro}</p> : null}

      {missingDefaults.length > 0 ? (
        <div className="admin-list-item admin-list-item--new">
          <p className="admin-field--hint">
            {missingDefaults.length} entrée(s) présente(s) dans le code mais pas encore en ligne : <strong>{missingDefaults.map(label).join(', ')}</strong>
          </p>
          <div className="admin-editor--actions">
            <button type="button" className="admin-btn" onClick={importMissing} disabled={status === 'saving'}>
              Importer
            </button>
          </div>
        </div>
      ) : null}

      <div className="admin-list">
        {items.map((item, index) => (
          <div className="admin-list-item" key={String(item.id)}>
            {editingId === item.id && draft ? (
              <>
                {config.preview ? config.preview(draft) : null}
                <EntryForm fields={fields} entry={draft} onChange={(k, v) => setDraft((prev) => ({ ...(prev as Entry), [k]: v }))} />
                <div className="admin-editor--actions admin-editor--sticky">
                  <button type="button" className="admin-btn" onClick={saveEdit} disabled={status === 'saving'}>
                    Publier
                  </button>
                  <button type="button" className="admin-link-btn" onClick={() => preview(withDraft(), pathFor(draft))}>
                    Prévisualiser
                  </button>
                  <button
                    type="button"
                    className="admin-link-btn"
                    onClick={() => {
                      setEditingId(null);
                      setDraft(null);
                    }}
                  >
                    Annuler
                  </button>
                  <StatusLine status={status} error={error} />
                </div>
              </>
            ) : (
              <>
                <div className="admin-list-item--summary">{label(item)}</div>
                <div className="admin-list-item--actions">
                  <button type="button" className="admin-icon-btn" onClick={() => moveItem(index, -1)} disabled={index === 0} aria-label="Monter">
                    ↑
                  </button>
                  <button
                    type="button"
                    className="admin-icon-btn"
                    onClick={() => moveItem(index, 1)}
                    disabled={index === items.length - 1}
                    aria-label="Descendre"
                  >
                    ↓
                  </button>
                  <button
                    type="button"
                    className="admin-link-btn"
                    onClick={() => {
                      setEditingId(Number(item.id));
                      setDraft({ ...item });
                    }}
                  >
                    Modifier
                  </button>
                  <button type="button" className="admin-link-btn admin-link-btn--danger" onClick={() => removeItem(item.id)}>
                    Supprimer
                  </button>
                </div>
              </>
            )}
          </div>
        ))}
        {items.length === 0 ? <p className="admin-field--hint">Aucune entrée pour le moment.</p> : null}
      </div>

      {adding ? (
        <div className="admin-list-item admin-list-item--new">
          {config.preview ? config.preview(newEntry) : null}
          <EntryForm fields={fields} entry={newEntry} onChange={(k, v) => setNewEntry((prev) => ({ ...prev, [k]: v }))} />
          <div className="admin-editor--actions">
            <button type="button" className="admin-btn" onClick={addNew}>
              Ajouter et publier
            </button>
            <button type="button" className="admin-link-btn" onClick={() => preview([...items, { ...newEntry, id: nextId(items) }], pathFor(newEntry))}>
              Prévisualiser
            </button>
            <button
              type="button"
              className="admin-link-btn"
              onClick={() => {
                setAdding(false);
                setNewEntry(emptyEntryFor(fields));
              }}
            >
              Annuler
            </button>
          </div>
        </div>
      ) : (
        <button type="button" className="admin-btn admin-btn--add" onClick={() => setAdding(true)}>
          + Ajouter
        </button>
      )}

      <div className="admin-editor--actions">
        <StatusLine status={status} error={error} />
      </div>
      <History section={section} onRestored={(data) => setItems(Array.isArray(data) ? (data as Entry[]) : [])} />
    </div>
  );
}
