'use client';

import { useState, type FormEvent } from 'react';
import { linksOf, missingEnglish } from './checks';
import { DraftFound } from './DraftFound';
import { Completeness, EntryFields, hasBilingual, LangSwitch, type FieldLang } from './EntryFields';
import { History } from './History';
import { LinkCheck } from './LinkCheck';
import { dropLocalDraft, readLocalDraft } from './localDraft';
import type { Entry, SectionConfig } from './types';
import { PreviewButtons, StatusLine, usePublish, type EditorLink } from './usePublish';
import { useUnsaved } from './useUnsaved';

interface Props extends EditorLink {
  section: string;
  config: SectionConfig;
  initialValue: Entry;
}

export default function ObjectEditor({ section, config, initialValue, version, onSaved, onDirty }: Props) {
  const [values, setValues] = useState<Entry>(initialValue);
  const [touched, setTouched] = useState(false);
  const [found, setFound] = useState(() => readLocalDraft<Entry>(section));
  const [lang, setLang] = useState<FieldLang>('fr');
  const { status, error, shown, publish, preview } = usePublish(section, { version, onSaved });
  useUnsaved(section, touched ? values : null, onDirty);
  const previewPath = typeof config.previewPath === 'function' ? config.previewPath(values) : config.previewPath || '/';
  const english = missingEnglish(config.fields, values);
  const links = linksOf([values]);

  const change = (next: Entry) => {
    setValues(next);
    setTouched(true);
    setFound(null);
  };

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (await publish(values)) setTouched(false);
  };

  return (
    <form className="admin-editor" data-lang={lang} onSubmit={onSubmit}>
      <h2>{config.title}</h2>
      {config.intro ? <p className="admin-field--hint">{config.intro}</p> : null}
      {found ? (
        <DraftFound
          at={found.at}
          what={config.title}
          onTake={() => change(found.value)}
          onDrop={() => {
            dropLocalDraft(section);
            setFound(null);
          }}
        />
      ) : null}
      {english.length > 0 ? <p className="admin-gap">Anglais manquant : {english.join(', ')}. Les pages anglaises montrent le texte français.</p> : null}
      {config.checks ? <Completeness checks={config.checks} entry={values} /> : null}
      {hasBilingual(config.fields) ? <LangSwitch lang={lang} onChange={setLang} missing={english.length} /> : null}
      <EntryFields fields={config.fields} entry={values} checks={config.checks} onChange={(key, value) => change({ ...values, [key]: value })} />
      <div className="admin-editor--actions admin-editor--sticky">
        <button type="submit" className="admin-btn" disabled={status === 'saving'} data-publish="" aria-keyshortcuts="Control+S Meta+S">
          Publier
        </button>
        <PreviewButtons onPreview={(size) => preview(values, previewPath, size)} disabled={status === 'previewing'} shown={shown} />
        {touched && status === 'idle' ? <span className="admin-field--hint">Modifications non publiées</span> : null}
        <StatusLine status={status} error={error} />
      </div>
      {links.length > 0 ? <LinkCheck urls={links} /> : null}
      <History
        section={section}
        config={config}
        current={values}
        onRestored={(data, next) => {
          setValues(data as Entry);
          setTouched(false);
          onSaved(data, next);
        }}
      />
    </form>
  );
}
