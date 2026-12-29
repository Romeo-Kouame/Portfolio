'use client';

import Image from 'next/image';
import { useRef, useState } from 'react';
import { Icon } from '@/components/ui/Icon';
import { canOptimize } from '@/lib/image';
import { mergeSheet, parseProjectSheet, sameProject } from '@/lib/projectSheet';
import { linksOf, missingAlt, missingEnglish, missingPicture } from './checks';
import type { ProjectDraft } from './adminApi';
import { DraftFound } from './DraftFound';
import { DraftFromLinks } from './DraftFromLinks';
import { fillGaps } from './fillGaps';
import { Completeness, EntryFields, hasBilingual, LangSwitch, type FieldLang } from './EntryFields';
import { History } from './History';
import { LinkCheck } from './LinkCheck';
import { dropLocalDraft, readLocalDraft } from './localDraft';
import type { Entry, FieldConfig, SectionConfig } from './types';
import { PreviewButtons, StatusLine, usePublish, type EditorLink } from './usePublish';
import { useUnsaved } from './useUnsaved';
import { errorText } from './when';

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

/** The picture that stands for an entry, or an empty frame of the same size. */
function Thumb({ src }: { src?: string }) {
  if (!src) return <span className="admin-thumb admin-thumb--empty" aria-hidden="true" />;
  return <Image src={src} alt="" width={72} height={48} className="admin-thumb" unoptimized={!canOptimize(src)} />;
}

/** Where the fields « à vérifier » come from. */
function origin(work: Work): string {
  if (work.imported) return work.id === null ? 'Fiche importée.' : 'Projet mis à jour avec ta fiche : ce qu’elle dit remplace ce qui était écrit.';
  return work.id === null ? 'Fiche préparée à partir de tes liens.' : 'Rubriques vides complétées à partir de tes liens.';
}

/** The entry being written: an existing one (id) or a new one. */
interface Work {
  id: number | null;
  entry: Entry;
  /** Fields written from links or from a sheet, still to be checked by the owner. */
  review?: string[];
  /** What the links or the sheet did not tell. */
  notes?: string[];
  /** Read from a FICHE-PROJET.md file. */
  imported?: boolean;
}

/** Several sheets read at once: the whole list as it would be, published in one go or not at all. */
interface Batch {
  items: Entry[];
  lines: { name: string; what: string; notes: string[] }[];
  /** How many sheets change something. */
  count: number;
}

// A sheet is a few pages of text: anything bigger is another file.
const MAX_SHEET = 200_000;

// A short list is read at a glance; a longer one gets a search box.
const SEARCH_FROM = 7;

const plain = (text: string) => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

interface Props extends EditorLink {
  section: string;
  config: SectionConfig;
  initialValue: Entry[];
  /** Opens straight on a new entry. */
  startNew?: boolean;
  /** Opens straight on this entry (from the search). */
  openId?: number;
  /** Opens straight on the form that prepares a sheet from links. */
  startDraft?: boolean;
  /** Says when an entry is open, so the phone's back button can close it. */
  onEditing?: (editing: boolean) => void;
}

export default function ListEditor({ section, config, initialValue, version, onSaved, onDirty, startNew, openId, startDraft, onEditing }: Props) {
  const { fields, summarize } = config;
  const [items, setItems] = useState<Entry[]>(initialValue || []);
  const [work, setWork] = useState<Work | null>(() => {
    if (startNew) return { id: null, entry: emptyEntryFor(fields) };
    const opened = openId === undefined ? undefined : (initialValue || []).find((item) => Number(item.id) === openId);
    return opened ? { id: Number(opened.id), entry: { ...opened } } : null;
  });
  const [lang, setLang] = useState<FieldLang>('fr');
  const [touched, setTouched] = useState(false);
  const [query, setQuery] = useState('');
  const [drafting, setDrafting] = useState(Boolean(startDraft));
  const [completing, setCompleting] = useState(false);
  const [sheetError, setSheetError] = useState('');
  const [batch, setBatch] = useState<Batch | null>(null);
  const sheetInput = useRef<HTMLInputElement>(null);
  const [found, setFound] = useState(() => readLocalDraft<Work>(section));
  const { status, error, shown: lastPreview, publish, preview } = usePublish(section, { version, onSaved });
  useUnsaved(section, touched ? work : null, onDirty);

  const label = (item: Entry) => (summarize ? summarize(item) : String(item.id));
  const shortName = (item: Entry) => String(item.projectName || '').split(' — ')[0] || label(item).split(' · ')[0];
  const pathFor = (item?: Entry) => (typeof config.previewPath === 'function' ? config.previewPath(item) : config.previewPath || '/');

  const persist = async (nextItems: Entry[]) => {
    if (await publish(nextItems)) {
      setItems(nextItems);
      return true;
    }
    return false;
  };

  /** Back to the list, at the entry that was open. */
  const close = (id: number | null) => {
    setWork(null);
    setTouched(false);
    onEditing?.(false);
    window.requestAnimationFrame(() => document.getElementById(`entry-${id}`)?.scrollIntoView({ block: 'center' }));
  };

  const start = (next: Work | null, changed = false) => {
    if (touched && !window.confirm('Abandonner les modifications non publiées ?')) return;
    if (touched) dropLocalDraft(section);
    if (!next) return close(work?.id ?? null);
    setWork(next);
    setTouched(changed);
    onEditing?.(true);
    window.scrollTo(0, 0);
  };
  const edit = (key: string, value: unknown) => {
    setWork((prev) => (prev ? { ...prev, entry: { ...prev.entry, [key]: value }, review: prev.review?.filter((field) => field !== key) } : prev));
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
    if (await persist(withWork())) close(work?.id ?? nextId(items));
  };

  /** A sheet written from links opens as a new entry, not yet published. */
  const takeDraft = (draft: ProjectDraft) => {
    setDrafting(false);
    start({ id: null, entry: { ...emptyEntryFor(fields), ...draft.entry }, review: draft.review, notes: draft.notes }, true);
  };

  /** A FICHE-PROJET.md file: a new entry, or the project of that name brought up to date. Nothing is published. */
  const readSheet = async (file: File) => {
    if (file.size > MAX_SHEET) throw new Error('Ce fichier est trop lourd pour une fiche (200 Ko au plus).');
    return parseProjectSheet(await file.text());
  };

  const takeSheet = async (file: File) => {
    setSheetError('');
    setBatch(null);
    try {
      const sheet = await readSheet(file);
      const known = sameProject(items, sheet);
      if (known) {
        const { entry, review } = mergeSheet(known, sheet);
        const notes = review.length > 0 ? sheet.notes : ['La fiche ne change rien à ce projet.', ...sheet.notes];
        start({ id: Number(known.id), entry, review, notes, imported: true }, review.length > 0);
      } else {
        start({ id: null, entry: { ...emptyEntryFor(fields), ...sheet.entry }, review: sheet.review, notes: sheet.notes, imported: true }, true);
      }
    } catch (err) {
      setSheetError(errorText(err, 'La fiche n’a pas pu être lue.'));
    }
  };

  /** Several sheets at once: each one updates its project or adds it, and the owner publishes them together. */
  const takeSheets = async (files: File[]) => {
    if (files.length === 1) return takeSheet(files[0]);
    if (files.length === 0) return undefined;
    setSheetError('');
    const next: Batch = { items: [...items], lines: [], count: 0 };
    for (const file of files) {
      try {
        const sheet = await readSheet(file);
        const known = sameProject(next.items, sheet);
        const { entry, review } = known
          ? mergeSheet(known, sheet)
          : { entry: { ...emptyEntryFor(fields), ...sheet.entry, id: nextId(next.items) }, review: sheet.review };
        next.items = known ? next.items.map((item) => (item === known ? entry : item)) : [...next.items, entry];
        const names = fields.filter((field) => review.includes(field.key)).length;
        if (names > 0) next.count += 1;
        next.lines.push({
          name: shortName(entry),
          what: !known ? 'nouveau projet' : names > 0 ? `${names} rubrique${names > 1 ? 's' : ''} mise${names > 1 ? 's' : ''} à jour` : 'rien ne change',
          notes: sheet.notes,
        });
      } catch (err) {
        next.lines.push({ name: file.name, what: 'fiche ignorée', notes: [errorText(err, 'La fiche n’a pas pu être lue.')] });
      }
    }
    setBatch(next);
    return undefined;
  };

  const publishBatch = async () => {
    if (batch && (await persist(batch.items))) setBatch(null);
  };

  /** On a sheet already online, only the empty fields take what the links told. */
  const takeGaps = (draft: ProjectDraft) => {
    setCompleting(false);
    if (!work) return;
    const { entry, filled } = fillGaps(work.entry, draft.entry);
    const notes = filled.length > 0 ? draft.notes : ['Les liens n’ont rien appris de plus : aucune rubrique vide n’a pu être remplie.', ...draft.notes];
    setWork({ ...work, entry, review: [...new Set([...(work.review || []), ...filled])], notes });
    if (filled.length > 0) {
      setTouched(true);
      setFound(null);
    }
    window.scrollTo(0, 0);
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

  if (work) {
    const english = missingEnglish(fields, work.entry).length;
    return (
      <div className="admin-editor admin-entry" data-lang={lang}>
        <div className="admin-entry--head">
          <button type="button" className="admin-back" onClick={() => start(null)}>
            <Icon name="caretLeft" size={18} />
            Retour à la liste
          </button>
          <h2>{work.id === null ? `Nouvelle entrée : ${config.title}` : shortName(work.entry)}</h2>
        </div>
        {config.preview ? <aside className="admin-entry--aside">{config.preview(work.entry)}</aside> : null}
        <div className="admin-entry--main">
          {config.checks ? <Completeness checks={config.checks} entry={work.entry} /> : null}
          {config.draftFromLinks && work.id !== null && !completing ? (
            <div className="admin-add-row">
              <button type="button" className="admin-btn admin-btn--add" onClick={() => setCompleting(true)}>
                <Icon name="sparkle" size={18} />
                Compléter à partir de liens
              </button>
            </div>
          ) : null}
          {completing ? (
            <DraftFromLinks
              completing
              initial={{
                repos: [work.entry.code].filter((link): link is string => typeof link === 'string' && /github\.com/i.test(link)),
                site: typeof work.entry.demo === 'string' ? work.entry.demo : '',
              }}
              onReady={takeGaps}
              onCancel={() => setCompleting(false)}
            />
          ) : null}
          {work.review?.length || work.notes?.length ? (
            <div className="admin-list-item--new admin-draft--done" role="note">
              <p>
                <strong>{origin(work)}</strong> Relis chaque champ marqué « à vérifier » : la mention disparaît dès que tu le modifies. Rien n’est en ligne
                avant « {work.id === null ? 'Ajouter et publier' : 'Publier'} ».
              </p>
              {work.notes?.length ? (
                <>
                  <p>À vérifier ou compléter :</p>
                  <ul>
                    {work.notes.map((note) => (
                      <li key={note}>{note}</li>
                    ))}
                  </ul>
                </>
              ) : null}
            </div>
          ) : null}
          {hasBilingual(fields) ? <LangSwitch lang={lang} onChange={setLang} missing={english} /> : null}
          <EntryFields fields={fields} entry={work.entry} checks={config.checks} review={work.review} onChange={edit} />
          <div className="admin-editor--actions admin-editor--sticky">
            <button type="button" className="admin-btn" onClick={saveWork} disabled={saving} data-publish="" aria-keyshortcuts="Control+S Meta+S">
              {work.id === null ? 'Ajouter et publier' : 'Publier'}
            </button>
            <PreviewButtons onPreview={(size) => preview(withWork(), pathFor(work.entry), size)} disabled={status === 'previewing'} shown={lastPreview} />
            <button type="button" className="admin-link-btn" onClick={() => start(null)}>
              Annuler
            </button>
            {touched && status === 'idle' ? <span className="admin-field--hint">Modifications non publiées</span> : null}
            <StatusLine status={status} error={error} />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-editor">
      <h2>{config.title}</h2>
      {config.intro ? <p className="admin-field--hint">{config.intro}</p> : null}

      {/* First on the screen: adding is what this list is opened for most. */}
      <div className="admin-add-row">
        <button type="button" className="admin-btn admin-btn--add" onClick={() => start({ id: null, entry: emptyEntryFor(fields) })}>
          <Icon name="plus" size={18} />
          Ajouter
        </button>
        {config.draftFromLinks && !drafting ? (
          <button type="button" className="admin-btn admin-btn--add" onClick={() => setDrafting(true)}>
            <Icon name="sparkle" size={18} />
            Préparer à partir de liens
          </button>
        ) : null}
        {config.sheetModel ? (
          <>
            <button type="button" className="admin-btn admin-btn--add" onClick={() => sheetInput.current?.click()}>
              <Icon name="download" size={18} className="admin-flip" />
              Importer des fiches
            </button>
            <input
              ref={sheetInput}
              type="file"
              accept=".md,.txt,text/markdown,text/plain"
              multiple
              aria-label="Fichiers des fiches projets"
              hidden
              onChange={(event) => {
                void takeSheets([...(event.target.files || [])]);
                event.target.value = '';
              }}
            />
          </>
        ) : null}
      </div>
      {config.sheetModel ? (
        <p className="admin-field--hint">
          Une fiche est le fichier FICHE-PROJET.md rempli dans ton projet. Tu peux en choisir plusieurs à la fois.{' '}
          <a href={config.sheetModel} download="FICHE-PROJET.md">
            Télécharger le modèle
          </a>
        </p>
      ) : null}
      {sheetError ? (
        <p className="admin-field--error" role="alert">
          {sheetError}
        </p>
      ) : null}
      {batch ? (
        <div className="admin-list-item--new admin-draft--done" role="status">
          <p>
            <strong>{batch.lines.length} fiches lues.</strong> Rien n’est en ligne avant « Publier ».
          </p>
          <ul>
            {batch.lines.map((line) => (
              <li key={line.name}>
                <strong>{line.name}</strong> : {line.what}
                {line.notes.map((note) => (
                  <span key={note} className="admin-batch--note">
                    {note}
                  </span>
                ))}
              </li>
            ))}
          </ul>
          <div className="admin-editor--actions">
            {batch.count > 0 ? (
              <>
                <button type="button" className="admin-btn" onClick={publishBatch} disabled={saving}>
                  Publier {batch.count > 1 ? `les ${batch.count} fiches` : 'la fiche'}
                </button>
                <PreviewButtons onPreview={(size) => preview(batch.items, pathFor(), size)} disabled={status === 'previewing'} shown={lastPreview} />
              </>
            ) : null}
            <button type="button" className="admin-link-btn" onClick={() => setBatch(null)}>
              Annuler
            </button>
          </div>
        </div>
      ) : null}
      {drafting ? <DraftFromLinks onReady={takeDraft} onCancel={() => setDrafting(false)} /> : null}

      {found ? (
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
        <label className="admin-field admin-search">
          <span>Chercher</span>
          <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Un nom, une technologie…" />
        </label>
      ) : null}

      <div className="admin-list">
        {shown.map(({ item, index }) => {
          const english = missingEnglish(fields, item);
          const alts = missingAlt(fields, item);
          const missing = config.checks ? config.checks.filter((check) => !check.done(item)).map((check) => check.label) : [];
          return (
            <div className="admin-list-item" key={String(item.id)} id={`entry-${item.id}`}>
              <div className="admin-row">
                {config.picture ? <Thumb src={config.picture(item)} /> : null}
                <div className="admin-row--text">
                  <div className="admin-list-item--summary">{label(item)}</div>
                  {config.checks ? (
                    <p className="admin-row--meta">
                      <span className="admin-score" data-complete={missing.length === 0 ? '' : undefined}>
                        {config.checks.length - missing.length}/{config.checks.length}
                        <span className="visually-hidden"> renseignés</span>
                      </span>
                      {missing.length > 0 ? ` · à compléter : ${missing.join(', ')}` : ' · complet'}
                    </p>
                  ) : null}
                  {english.length > 0 ? <p className="admin-gap">Anglais manquant : {english.join(', ')}</p> : null}
                  {alts > 0 ? <p className="admin-gap">{alts} image(s) sans description pour les non-voyants</p> : null}
                  {missingPicture(fields, item) ? (
                    <p className="admin-gap">Aucune capture : la carte et l’aperçu des liens partagés montreront un dessin à la place.</p>
                  ) : null}
                </div>
                <div className="admin-row--move">
                  <button
                    type="button"
                    className="admin-icon-btn"
                    onClick={() => moveItem(index, -1)}
                    disabled={index === 0 || saving || Boolean(searching)}
                    aria-label={`Monter ${label(item)}`}
                  >
                    <Icon name="arrowUp" size={18} />
                  </button>
                  <button
                    type="button"
                    className="admin-icon-btn"
                    onClick={() => moveItem(index, 1)}
                    disabled={index === items.length - 1 || saving || Boolean(searching)}
                    aria-label={`Descendre ${label(item)}`}
                  >
                    <Icon name="arrowUp" size={18} className="admin-flip" />
                  </button>
                </div>
              </div>
              <div className="admin-list-item--actions">
                <button type="button" className="admin-btn admin-btn--quiet" onClick={() => start({ id: Number(item.id), entry: { ...item } })}>
                  Modifier
                </button>
                <button type="button" className="admin-link-btn" onClick={() => duplicate(item)}>
                  Dupliquer
                </button>
                <button type="button" className="admin-link-btn admin-link-btn--danger" onClick={() => removeItem(item.id)} disabled={saving}>
                  Supprimer
                </button>
              </div>
            </div>
          );
        })}
        {items.length === 0 ? <p className="admin-field--hint">Aucune entrée pour le moment.</p> : null}
        {items.length > 0 && shown.length === 0 ? <p className="admin-field--hint">Rien ne correspond à cette recherche.</p> : null}
      </div>

      <div className="admin-editor--actions">
        <StatusLine status={status} error={error} />
      </div>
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
