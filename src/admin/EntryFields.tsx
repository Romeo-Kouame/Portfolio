'use client';

import type { MouseEvent } from 'react';
import AdminField from './AdminField';
import { missingEnglish } from './checks';
import type { Check, Entry, FieldConfig } from './types';

export type FieldLang = 'fr' | 'en';

interface Group {
  title?: string;
  fields: FieldConfig[];
}

function groupsOf(fields: FieldConfig[]): Group[] {
  const groups: Group[] = [];
  for (const field of fields) {
    if (field.group || groups.length === 0) groups.push({ title: field.group, fields: [] });
    groups[groups.length - 1].fields.push(field);
  }
  return groups;
}

/** What a folded group still lacks, said on its title so nothing hides in a closed block. */
function lacks(group: Group, entry: Entry, checks: Check[] = [], review: string[] = []): string {
  const keys = new Set(group.fields.map((field) => field.key));
  const missing = checks.filter((check) => keys.has(check.keys[0]) && !check.done(entry)).length;
  const english = missingEnglish(group.fields, entry).length;
  const unchecked = review.filter((key) => keys.has(key)).length;
  return [missing ? `${missing} à remplir` : '', english ? `${english} à traduire` : '', unchecked ? `${unchecked} à vérifier` : '']
    .filter(Boolean)
    .join(' · ');
}

/** The fields of an entry, folded by group when the section has groups. */
export function EntryFields({
  fields,
  entry,
  checks,
  review = [],
  onChange,
}: {
  fields: FieldConfig[];
  entry: Entry;
  checks?: Check[];
  /** Fields filled in for the owner, marked until he changes them. */
  review?: string[];
  onChange: (key: string, value: unknown) => void;
}) {
  const field = (config: FieldConfig) => (
    <div key={config.key} data-field={config.key} data-review={review.includes(config.key) ? '' : undefined}>
      {review.includes(config.key) ? <span className="admin-review">à vérifier</span> : null}
      <AdminField field={config} value={entry[config.key]} onChange={(value) => onChange(config.key, value)} />
    </div>
  );
  const groups = groupsOf(fields);
  if (groups.length < 2) return <>{fields.map(field)}</>;
  return (
    <>
      {groups.map((group, index) => {
        const note = lacks(group, entry, checks, review);
        return (
          <details key={group.title} className="admin-group" open={index === 0}>
            <summary>
              <span>{group.title}</span>
              {note ? <span className="admin-group--note">{note}</span> : null}
            </summary>
            <div className="admin-group--body">{group.fields.map(field)}</div>
          </details>
        );
      })}
    </>
  );
}

/** Opens the block that holds a field, brings it into view and puts the cursor in it. */
function reach(event: MouseEvent<HTMLButtonElement>, key: string) {
  const holder = event.currentTarget.closest('.admin-editor')?.querySelector<HTMLElement>(`[data-field="${key}"]`);
  if (!holder) return;
  const group = holder.closest('details');
  if (group) group.open = true;
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  holder.scrollIntoView({ block: 'center', behavior: still ? 'auto' : 'smooth' });
  const input = Array.from(holder.querySelectorAll<HTMLElement>('input, textarea, select')).find((element) => element.offsetParent !== null);
  input?.focus({ preventScroll: true });
}

/** How far an entry is from telling everything it should, and a way to each missing piece. */
export function Completeness({ checks, entry }: { checks: Check[]; entry: Entry }) {
  const missing = checks.filter((check) => !check.done(entry));
  const done = checks.length - missing.length;
  return (
    <div className="admin-progress">
      <label>
        <span>
          <strong>
            {done} sur {checks.length}
          </strong>{' '}
          renseignés
        </span>
        <progress value={done} max={checks.length} />
      </label>
      {missing.length > 0 ? (
        <div className="admin-progress--missing" role="group" aria-label="Ce qui manque">
          {missing.map((check) => (
            <button key={check.label} type="button" className="admin-chip" onClick={(event) => reach(event, check.keys[0])}>
              {check.label}
            </button>
          ))}
        </div>
      ) : (
        <p className="admin-editor--success">Fiche complète</p>
      )}
    </div>
  );
}

/** On a phone, one language at a time: the other one waits behind this switch. */
export function LangSwitch({ lang, onChange, missing }: { lang: FieldLang; onChange: (lang: FieldLang) => void; missing: number }) {
  return (
    <div className="admin-langs" role="group" aria-label="Langue des champs">
      <button type="button" aria-pressed={lang === 'fr'} onClick={() => onChange('fr')}>
        Français
      </button>
      <button type="button" aria-pressed={lang === 'en'} onClick={() => onChange('en')}>
        Anglais
        {missing > 0 ? (
          <span className="admin-count">
            {missing}
            <span className="visually-hidden"> à traduire</span>
          </span>
        ) : null}
      </button>
    </div>
  );
}

export const hasBilingual = (fields: FieldConfig[]) => fields.some((field) => field.type.startsWith('bilingual') || field.type === 'gallery');
