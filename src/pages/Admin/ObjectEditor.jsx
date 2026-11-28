import React, { useState } from 'react';
import AdminField from './AdminField';
import { saveSection } from './adminApi';

export default function ObjectEditor({ section, title, fields, initialValue }) {
    const [values, setValues] = useState(initialValue);
    const [status, setStatus] = useState('idle'); // idle | saving | saved | error
    const [error, setError] = useState('');

    const handleFieldChange = (key, newVal) => {
        setValues((prev) => ({ ...prev, [key]: newVal }));
    };

    const handleSave = async (e) => {
        e.preventDefault();
        setStatus('saving');
        setError('');
        try {
            await saveSection(section, values);
            setStatus('saved');
            setTimeout(() => setStatus('idle'), 2000);
        } catch (err) {
            setStatus('error');
            setError(err.message);
        }
    };

    return (
        <form className="admin-editor" onSubmit={handleSave}>
            <h2>{title}</h2>
            {fields.map((field) => (
                <AdminField
                    key={field.key}
                    field={field}
                    value={values[field.key]}
                    onChange={(v) => handleFieldChange(field.key, v)}
                />
            ))}
            <div className="admin-editor--actions">
                <button type="submit" className="admin-btn" disabled={status === 'saving'}>
                    {status === 'saving' ? 'Enregistrement...' : 'Enregistrer'}
                </button>
                {status === 'saved' && <span className="admin-editor--success">Enregistré ✓</span>}
                {status === 'error' && <span className="admin-editor--error">{error}</span>}
            </div>
        </form>
    );
}
