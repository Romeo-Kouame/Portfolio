import React, { useState } from 'react';
import AdminField from './AdminField';
import { saveSection } from './adminApi';

function emptyEntryFor(fields) {
    const entry = {};
    for (const field of fields) {
        if (field.type === 'bilingual-text' || field.type === 'bilingual-textarea') {
            entry[field.key] = { fr: '', en: '' };
        } else if (field.type === 'tags') {
            entry[field.key] = [];
        } else {
            entry[field.key] = '';
        }
    }
    return entry;
}

function nextId(items) {
    return items.reduce((max, item) => Math.max(max, item.id || 0), 0) + 1;
}

function EntryForm({ fields, entry, onChange }) {
    return (
        <>
            {fields.map((field) => (
                <AdminField
                    key={field.key}
                    field={field}
                    value={entry[field.key]}
                    onChange={(v) => onChange(field.key, v)}
                />
            ))}
        </>
    );
}

export default function ListEditor({ section, title, fields, initialValue, summarize, fallback }) {
    const [items, setItems] = useState(initialValue || []);
    const [editingId, setEditingId] = useState(null);
    const [draft, setDraft] = useState(null);
    const [adding, setAdding] = useState(false);
    const [newEntry, setNewEntry] = useState(emptyEntryFor(fields));
    const [status, setStatus] = useState('idle');
    const [error, setError] = useState('');

    const persist = async (nextItems) => {
        setStatus('saving');
        setError('');
        try {
            await saveSection(section, nextItems);
            setItems(nextItems);
            setStatus('saved');
            setTimeout(() => setStatus('idle'), 2000);
        } catch (err) {
            setStatus('error');
            setError(err.message);
        }
    };

    const startEdit = (item) => {
        setEditingId(item.id);
        setDraft({ ...item });
    };

    const cancelEdit = () => {
        setEditingId(null);
        setDraft(null);
    };

    const saveEdit = async () => {
        const nextItems = items.map((it) => (it.id === editingId ? draft : it));
        await persist(nextItems);
        cancelEdit();
    };

    const removeItem = async (id) => {
        if (!window.confirm('Supprimer cette entrée ?')) return;
        const nextItems = items.filter((it) => it.id !== id);
        await persist(nextItems);
    };

    const moveItem = async (id, direction) => {
        const index = items.findIndex((it) => it.id === id);
        const targetIndex = index + direction;
        if (targetIndex < 0 || targetIndex >= items.length) return;
        const nextItems = [...items];
        [nextItems[index], nextItems[targetIndex]] = [nextItems[targetIndex], nextItems[index]];
        await persist(nextItems);
    };

    // Entries added to the code defaults (src/data) after the database was
    // filled don't show up on the site until imported here.
    const labelOf = (item) => String(summarize ? summarize(item) : item.id).trim().toLowerCase();
    const existingLabels = new Set(items.map(labelOf));
    const missingDefaults = Array.isArray(fallback) && fallback !== initialValue
        ? fallback.filter((item) => !existingLabels.has(labelOf(item)))
        : [];

    const importMissing = async () => {
        let id = nextId(items);
        const imported = missingDefaults.map((item) => ({ ...item, id: id++ }));
        // Defaults are ordered newest first, so imported entries go on top.
        await persist([...imported, ...items]);
    };

    const addNew = async () => {
        const entry = { ...newEntry, id: nextId(items) };
        const nextItems = [...items, entry];
        await persist(nextItems);
        setAdding(false);
        setNewEntry(emptyEntryFor(fields));
    };

    return (
        <div className="admin-editor">
            <h2>{title}</h2>

            {missingDefaults.length > 0 && (
                <div className="admin-list-item admin-list-item--new">
                    <p className="admin-field--hint">
                        {missingDefaults.length} entrée(s) présente(s) dans le code mais pas encore en ligne :{' '}
                        <strong>{missingDefaults.map((item) => (summarize ? summarize(item) : item.id)).join(', ')}</strong>
                    </p>
                    <div className="admin-editor--actions">
                        <button type="button" className="admin-btn" onClick={importMissing} disabled={status === 'saving'}>
                            Importer
                        </button>
                    </div>
                </div>
            )}

            <div className="admin-list">
                {items.map((item, index) => (
                    <div className="admin-list-item" key={item.id}>
                        {editingId === item.id ? (
                            <>
                                <EntryForm
                                    fields={fields}
                                    entry={draft}
                                    onChange={(key, v) => setDraft((prev) => ({ ...prev, [key]: v }))}
                                />
                                <div className="admin-editor--actions">
                                    <button type="button" className="admin-btn" onClick={saveEdit}>
                                        Sauvegarder
                                    </button>
                                    <button type="button" className="admin-link-btn" onClick={cancelEdit}>
                                        Annuler
                                    </button>
                                </div>
                            </>
                        ) : (
                            <>
                                <div className="admin-list-item--summary">
                                    {summarize ? summarize(item) : item.id}
                                </div>
                                <div className="admin-list-item--actions">
                                    <button type="button" className="admin-icon-btn" onClick={() => moveItem(item.id, -1)} disabled={index === 0} title="Monter">↑</button>
                                    <button type="button" className="admin-icon-btn" onClick={() => moveItem(item.id, 1)} disabled={index === items.length - 1} title="Descendre">↓</button>
                                    <button type="button" className="admin-link-btn" onClick={() => startEdit(item)}>Modifier</button>
                                    <button type="button" className="admin-link-btn admin-link-btn--danger" onClick={() => removeItem(item.id)}>Supprimer</button>
                                </div>
                            </>
                        )}
                    </div>
                ))}
                {items.length === 0 && <p className="admin-field--hint">Aucune entrée pour le moment.</p>}
            </div>

            {adding ? (
                <div className="admin-list-item admin-list-item--new">
                    <EntryForm
                        fields={fields}
                        entry={newEntry}
                        onChange={(key, v) => setNewEntry((prev) => ({ ...prev, [key]: v }))}
                    />
                    <div className="admin-editor--actions">
                        <button type="button" className="admin-btn" onClick={addNew}>
                            Ajouter
                        </button>
                        <button type="button" className="admin-link-btn" onClick={() => { setAdding(false); setNewEntry(emptyEntryFor(fields)); }}>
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
                {status === 'saving' && <span>Enregistrement...</span>}
                {status === 'saved' && <span className="admin-editor--success">Enregistré ✓</span>}
                {status === 'error' && <span className="admin-editor--error">{error}</span>}
            </div>
        </div>
    );
}
