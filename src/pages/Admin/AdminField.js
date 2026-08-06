import React, { useState } from 'react';
import { uploadFile } from './adminApi';
import { translateFrToEn } from './translate';

function TextField({ label, value, onChange, multiline }) {
    const Tag = multiline ? 'textarea' : 'input';
    return (
        <label className="admin-field">
            <span>{label}</span>
            <Tag
                value={value || ''}
                onChange={(e) => onChange(e.target.value)}
                rows={multiline ? 4 : undefined}
            />
        </label>
    );
}

function BilingualField({ label, value, onChange, multiline }) {
    const val = value || { fr: '', en: '' };
    const Tag = multiline ? 'textarea' : 'input';
    const [translating, setTranslating] = useState(false);
    const [translateError, setTranslateError] = useState('');

    const handleTranslate = async () => {
        setTranslating(true);
        setTranslateError('');
        try {
            const translated = await translateFrToEn(val.fr);
            onChange({ ...val, en: translated });
        } catch (err) {
            setTranslateError(err.message);
        } finally {
            setTranslating(false);
        }
    };

    return (
        <div className="admin-field admin-field--bilingual">
            <span>{label}</span>
            <div className="admin-field--bilingual-row">
                <label>
                    <span className="admin-field--lang-tag">FR</span>
                    <Tag
                        value={val.fr || ''}
                        onChange={(e) => onChange({ ...val, fr: e.target.value })}
                        rows={multiline ? 4 : undefined}
                    />
                </label>
                <label>
                    <span className="admin-field--lang-tag">EN</span>
                    <Tag
                        value={val.en || ''}
                        onChange={(e) => onChange({ ...val, en: e.target.value })}
                        rows={multiline ? 4 : undefined}
                    />
                </label>
            </div>
            <button
                type="button"
                className="admin-link-btn"
                onClick={handleTranslate}
                disabled={translating || !val.fr}
            >
                {translating ? 'Traduction...' : 'Traduire FR → EN'}
            </button>
            {translateError && <p className="admin-field--error">{translateError}</p>}
        </div>
    );
}

function ImageField({ label, value, onChange }) {
    const [uploading, setUploading] = useState(false);
    const [error, setError] = useState('');

    const handleFile = async (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        setUploading(true);
        setError('');
        try {
            const url = await uploadFile(file);
            onChange(url);
        } catch (err) {
            setError(err.message);
        } finally {
            setUploading(false);
        }
    };

    return (
        <div className="admin-field">
            <span>{label}</span>
            <div className="admin-field--image-row">
                {value ? (
                    <img src={value} alt="" className="admin-field--preview" />
                ) : (
                    <div className="admin-field--preview admin-field--preview-empty">?</div>
                )}
                <div>
                    <input type="file" accept="image/*" onChange={handleFile} disabled={uploading} />
                    {uploading && <p className="admin-field--hint">Envoi en cours...</p>}
                    {error && <p className="admin-field--error">{error}</p>}
                    {value && (
                        <button type="button" className="admin-link-btn" onClick={() => onChange('')}>
                            Retirer l'image
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}

function FileField({ label, value, onChange, accept }) {
    const [uploading, setUploading] = useState(false);
    const [error, setError] = useState('');

    const handleFile = async (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        setUploading(true);
        setError('');
        try {
            const url = await uploadFile(file);
            onChange(url);
        } catch (err) {
            setError(err.message);
        } finally {
            setUploading(false);
        }
    };

    return (
        <div className="admin-field">
            <span>{label}</span>
            <input type="file" accept={accept} onChange={handleFile} disabled={uploading} />
            {uploading && <p className="admin-field--hint">Envoi en cours...</p>}
            {error && <p className="admin-field--error">{error}</p>}
            {value && (
                <p className="admin-field--hint">
                    Fichier actuel : <a href={value} target="_blank" rel="noreferrer">voir</a>
                </p>
            )}
        </div>
    );
}

function SelectField({ label, value, onChange, options }) {
    return (
        <label className="admin-field">
            <span>{label}</span>
            <select value={value || options[0]?.value || ''} onChange={(e) => onChange(e.target.value)}>
                {options.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                        {opt.label}
                    </option>
                ))}
            </select>
        </label>
    );
}

function MonthField({ label, value, onChange, allowPresent }) {
    const isPresent = value === 'Present';
    return (
        <div className="admin-field">
            <span>{label}</span>
            <input
                type="month"
                value={isPresent ? '' : (value || '')}
                onChange={(e) => onChange(e.target.value)}
                disabled={isPresent}
            />
            {allowPresent && (
                <label className="admin-field--checkbox">
                    <input
                        type="checkbox"
                        checked={isPresent}
                        onChange={(e) => onChange(e.target.checked ? 'Present' : '')}
                    />
                    En cours / Présent
                </label>
            )}
        </div>
    );
}

function TagsField({ label, value, onChange }) {
    const text = Array.isArray(value) ? value.join(', ') : '';
    return (
        <label className="admin-field">
            <span>{label}</span>
            <input
                value={text}
                onChange={(e) =>
                    onChange(
                        e.target.value
                            .split(',')
                            .map((tag) => tag.trim())
                            .filter(Boolean)
                    )
                }
            />
        </label>
    );
}

export default function AdminField({ field, value, onChange }) {
    switch (field.type) {
        case 'bilingual-text':
            return <BilingualField label={field.label} value={value} onChange={onChange} />;
        case 'bilingual-textarea':
            return <BilingualField label={field.label} value={value} onChange={onChange} multiline />;
        case 'textarea':
            return <TextField label={field.label} value={value} onChange={onChange} multiline />;
        case 'image':
            return <ImageField label={field.label} value={value} onChange={onChange} />;
        case 'file':
            return <FileField label={field.label} value={value} onChange={onChange} accept={field.accept} />;
        case 'tags':
            return <TagsField label={field.label} value={value} onChange={onChange} />;
        case 'select':
            return <SelectField label={field.label} value={value} onChange={onChange} options={field.options} />;
        case 'month':
            return <MonthField label={field.label} value={value} onChange={onChange} allowPresent={field.allowPresent} />;
        case 'text':
        default:
            return <TextField label={field.label} value={value} onChange={onChange} />;
    }
}
