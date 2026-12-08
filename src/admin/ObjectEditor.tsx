'use client';

import { useState, type FormEvent } from 'react';
import AdminField from './AdminField';
import { History } from './History';
import type { Entry, SectionConfig } from './types';
import { StatusLine, usePublish } from './usePublish';

interface Props {
  section: string;
  config: SectionConfig;
  initialValue: Entry;
}

export default function ObjectEditor({ section, config, initialValue }: Props) {
  const [values, setValues] = useState<Entry>(initialValue);
  const { status, error, publish, preview } = usePublish(section);
  const previewPath = typeof config.previewPath === 'function' ? config.previewPath(values) : config.previewPath || '/';

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    await publish(values);
  };

  return (
    <form className="admin-editor" onSubmit={onSubmit}>
      <h2>{config.title}</h2>
      {config.intro ? <p className="admin-field--hint">{config.intro}</p> : null}
      {config.fields.map((field) => (
        <AdminField key={field.key} field={field} value={values[field.key]} onChange={(v) => setValues((prev) => ({ ...prev, [field.key]: v }))} />
      ))}
      <div className="admin-editor--actions admin-editor--sticky">
        <button type="submit" className="admin-btn" disabled={status === 'saving'}>
          Publier
        </button>
        <button type="button" className="admin-link-btn" onClick={() => preview(values, previewPath)} disabled={status === 'previewing'}>
          Prévisualiser
        </button>
        <StatusLine status={status} error={error} />
      </div>
      <History section={section} onRestored={(data) => setValues(data as Entry)} />
    </form>
  );
}
