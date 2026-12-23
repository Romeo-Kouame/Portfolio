'use client';

import Image from 'next/image';
import { useState, type ChangeEvent } from 'react';
import { DOMAINS, domainOf } from '@/lib/domains';
import { uploadFile } from './adminApi';
import { prepareImage } from './prepareImage';
import { translateFrToEn } from './translate';
import type { Bilingual, FieldConfig, FieldOption, GalleryImage } from './types';

interface Props<T = unknown> {
  label: string;
  value: T;
  onChange: (value: T) => void;
}

const message = (error: unknown) => (error instanceof Error ? error.message : 'Erreur inattendue.');

// Uploaded pictures come from Vercel Blob or the site itself; both can be optimized.
function Preview({ src }: { src: string }) {
  return <Image src={src} alt="" width={64} height={64} className="admin-field--preview" unoptimized={!/^\/|\.public\.blob\.vercel-storage\.com/.test(src)} />;
}

function TextField({ label, value, onChange, multiline, placeholder }: Props<string | undefined> & { multiline?: boolean; placeholder?: string }) {
  return (
    <label className="admin-field">
      <span>{label}</span>
      {multiline ? (
        <textarea value={value || ''} rows={4} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
      ) : (
        <input value={value || ''} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
      )}
    </label>
  );
}

function BilingualField({
  label,
  value,
  onChange,
  multiline,
  placeholder,
}: Props<Bilingual | string | undefined> & { multiline?: boolean; placeholder?: string }) {
  const val: Bilingual = typeof value === 'string' ? { fr: value, en: '' } : value || { fr: '', en: '' };
  const [translating, setTranslating] = useState(false);
  const [translateError, setTranslateError] = useState('');

  const handleTranslate = async () => {
    setTranslating(true);
    setTranslateError('');
    try {
      onChange({ ...val, en: await translateFrToEn(val.fr) });
    } catch (error) {
      setTranslateError(message(error));
    } finally {
      setTranslating(false);
    }
  };

  const input = (lang: 'fr' | 'en') => {
    const props = {
      value: val[lang] || '',
      placeholder: lang === 'fr' ? placeholder : undefined,
      onChange: (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => onChange({ ...val, [lang]: e.target.value }),
    };
    return multiline ? <textarea rows={5} {...props} /> : <input {...props} />;
  };

  return (
    <div className="admin-field admin-field--bilingual">
      <span>{label}</span>
      <div className="admin-field--bilingual-row">
        <label className="admin-bi admin-bi--fr">
          <span className="admin-field--lang-tag">FR</span>
          {input('fr')}
        </label>
        <label className="admin-bi admin-bi--en">
          <span className="admin-field--lang-tag">EN</span>
          {input('en')}
        </label>
      </div>
      <button type="button" className="admin-link-btn" onClick={handleTranslate} disabled={translating || !val.fr}>
        {translating ? 'Traduction…' : 'Traduire FR → EN'}
      </button>
      {translateError ? <p className="admin-field--error">{translateError}</p> : null}
    </div>
  );
}

function useUpload(onDone: (url: string) => void) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const handle = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError('');
    try {
      onDone(await uploadFile((await prepareImage(file)).file));
    } catch (err) {
      setError(message(err));
    } finally {
      setUploading(false);
    }
  };
  return { uploading, error, handle };
}

function ImageField({ label, value, onChange }: Props<string | undefined>) {
  const { uploading, error, handle } = useUpload(onChange);
  return (
    <div className="admin-field">
      <span>{label}</span>
      <div className="admin-field--image-row">
        {value ? <Preview src={value} /> : <div className="admin-field--preview admin-field--preview-empty">?</div>}
        <div>
          <input type="file" accept="image/*" onChange={handle} disabled={uploading} />
          {uploading ? <p className="admin-field--hint">Envoi en cours…</p> : null}
          {error ? <p className="admin-field--error">{error}</p> : null}
          {value ? (
            <button type="button" className="admin-link-btn" onClick={() => onChange('')}>
              Retirer l’image
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
}

function FileField({ label, value, onChange, accept }: Props<string | undefined> & { accept?: string }) {
  const { uploading, error, handle } = useUpload(onChange);
  return (
    <div className="admin-field">
      <span>{label}</span>
      <input type="file" accept={accept} onChange={handle} disabled={uploading} />
      {uploading ? <p className="admin-field--hint">Envoi en cours…</p> : null}
      {error ? <p className="admin-field--error">{error}</p> : null}
      {value ? (
        <p className="admin-field--hint">
          Fichier actuel :{' '}
          <a href={value} target="_blank" rel="noreferrer">
            voir
          </a>
        </p>
      ) : null}
    </div>
  );
}

function SelectField({ label, value, onChange, options }: Props<string | undefined> & { options: FieldOption[] }) {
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

// One choice in the closed list of domains, kept in both languages.
function DomainField({ label, value, onChange }: Props<Bilingual | string | undefined>) {
  const now = domainOf({ sector: value });
  const chosen = DOMAINS.find((domain) => typeof now === 'object' && domain.fr === now.fr);
  // A word from before the list: named, so that nobody thinks the field was empty.
  const typed = typeof value === 'string' ? value : value?.fr;
  return (
    <label className="admin-field">
      <span>{label}</span>
      <select
        value={chosen?.fr || ''}
        onChange={(e) => {
          const domain = DOMAINS.find((item) => item.fr === e.target.value);
          onChange(domain ? { fr: domain.fr, en: domain.en } : { fr: '', en: '' });
        }}
      >
        <option value="">{typed ? `À choisir (aujourd’hui : ${typed})` : 'À choisir'}</option>
        {DOMAINS.map((domain) => (
          <option key={domain.fr} value={domain.fr}>
            {domain.fr}
          </option>
        ))}
      </select>
    </label>
  );
}

function MonthField({ label, value, onChange, allowPresent }: Props<string | undefined> & { allowPresent?: boolean }) {
  const isPresent = value === 'Present';
  return (
    <div className="admin-field">
      <span>{label}</span>
      <input type="month" value={isPresent ? '' : value || ''} onChange={(e) => onChange(e.target.value)} disabled={isPresent} />
      {allowPresent ? (
        <label className="admin-field--checkbox">
          <input type="checkbox" checked={isPresent} onChange={(e) => onChange(e.target.checked ? 'Present' : '')} />
          En cours / aujourd’hui
        </label>
      ) : null}
    </div>
  );
}

const split = (text: string) =>
  text
    .split(',')
    .map((tag) => tag.trim())
    .filter(Boolean);

function TagsField({ label, value, onChange }: Props<string[] | undefined>) {
  // Typed as text and split on save, so a trailing comma doesn't vanish while typing.
  const joined = Array.isArray(value) ? value.join(', ') : '';
  const [text, setText] = useState(joined);
  const typed = split(text).join(', ');
  const shown = typed === joined ? text : joined;
  return (
    <label className="admin-field">
      <span>{label}</span>
      <input
        value={shown}
        onChange={(e) => {
          setText(e.target.value);
          onChange(split(e.target.value));
        }}
      />
    </label>
  );
}

function CheckboxField({ label, value, onChange, hint }: Props<boolean | undefined> & { hint?: string }) {
  return (
    <div className="admin-field">
      <label className="admin-field--checkbox">
        <input type="checkbox" checked={Boolean(value)} onChange={(e) => onChange(e.target.checked)} />
        {label}
      </label>
      {hint ? <p className="admin-field--hint">{hint}</p> : null}
    </div>
  );
}

// Ordered list of images, each with a bilingual alternative text and caption.
function GalleryField({ label, value, onChange }: Props<GalleryImage[] | undefined>) {
  const items = Array.isArray(value) ? value : [];
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  const handleFiles = async (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    e.target.value = '';
    if (files.length === 0) return;
    setUploading(true);
    setError('');
    try {
      const added: GalleryImage[] = [];
      for (const picked of files) {
        const { file, blur } = await prepareImage(picked);
        added.push({ url: await uploadFile(file), blur, alt: { fr: '', en: '' }, caption: { fr: '', en: '' } });
      }
      onChange([...items, ...added]);
    } catch (err) {
      setError(message(err));
    } finally {
      setUploading(false);
    }
  };

  const update = (index: number, patch: Partial<GalleryImage>) => onChange(items.map((item, i) => (i === index ? { ...item, ...patch } : item)));
  const remove = (index: number) => onChange(items.filter((_, i) => i !== index));
  const move = (index: number, delta: number) => {
    const target = index + delta;
    if (target < 0 || target >= items.length) return;
    const next = items.slice();
    [next[index], next[target]] = [next[target], next[index]];
    onChange(next);
  };

  const pair = (item: GalleryImage, index: number, key: 'alt' | 'caption', placeholders: [string, string]) => (
    <div className="admin-field--bilingual-row">
      {(['fr', 'en'] as const).map((lang, i) => (
        <label key={lang} className={`admin-bi admin-bi--${lang}`}>
          <span className="admin-field--lang-tag">{lang.toUpperCase()}</span>
          <input
            value={item[key]?.[lang] || ''}
            placeholder={placeholders[i]}
            onChange={(e) => update(index, { [key]: { ...item[key], [lang]: e.target.value } })}
          />
        </label>
      ))}
    </div>
  );

  return (
    <div className="admin-field">
      <span>{label}</span>
      {items.map((item, index) => (
        <div className="admin-field--image-row" key={`${item.url}-${index}`}>
          <Preview src={item.url} />
          <div>
            {item.alt?.fr?.trim() ? null : <p className="admin-gap">Décrivez cette image en une phrase, pour qui ne la voit pas.</p>}
            {pair(item, index, 'alt', ['Texte alternatif : ce qu’on voit', 'Alt text: what it shows'])}
            {pair(item, index, 'caption', ['Légende (facultatif)', 'Caption (optional)'])}
          </div>
          <div>
            <button type="button" className="admin-link-btn" onClick={() => move(index, -1)} disabled={index === 0}>
              Monter
            </button>
            <button type="button" className="admin-link-btn" onClick={() => move(index, 1)} disabled={index === items.length - 1}>
              Descendre
            </button>
            <button type="button" className="admin-link-btn" onClick={() => remove(index)}>
              Retirer
            </button>
          </div>
        </div>
      ))}
      <input type="file" accept="image/*" multiple onChange={handleFiles} disabled={uploading} />
      {uploading ? <p className="admin-field--hint">Envoi en cours…</p> : null}
      {error ? <p className="admin-field--error">{error}</p> : null}
    </div>
  );
}

export default function AdminField({ field, value, onChange }: { field: FieldConfig; value: unknown; onChange: (value: unknown) => void }) {
  const common = { label: field.label, onChange };
  switch (field.type) {
    case 'checkbox':
      return <CheckboxField {...common} value={value as boolean} hint={field.hint} />;
    case 'gallery':
      return <GalleryField {...common} value={value as GalleryImage[]} />;
    case 'bilingual-text':
      return <BilingualField {...common} value={value as Bilingual} placeholder={field.placeholder} />;
    case 'bilingual-textarea':
      return <BilingualField {...common} value={value as Bilingual} placeholder={field.placeholder} multiline />;
    case 'textarea':
      return <TextField {...common} value={value as string} placeholder={field.placeholder} multiline />;
    case 'image':
      return <ImageField {...common} value={value as string} />;
    case 'file':
      return <FileField {...common} value={value as string} accept={field.accept} />;
    case 'tags':
      return <TagsField {...common} value={value as string[]} />;
    case 'select':
      return <SelectField {...common} value={value as string} options={field.options || []} />;
    case 'domain':
      return <DomainField {...common} value={value as Bilingual} />;
    case 'month':
      return <MonthField {...common} value={value as string} allowPresent={field.allowPresent} />;
    case 'text':
    default:
      return <TextField {...common} value={value as string} placeholder={field.placeholder} />;
  }
}
