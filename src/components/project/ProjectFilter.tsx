'use client';

import Link from 'next/link';
import { type ReactNode, useEffect, useMemo, useState, useSyncExternalStore } from 'react';
import wallStyles from '@/components/home/Sections.module.css';
import { byRecent } from '@/lib/gallery';
import { allTags } from '@/lib/tech';
import styles from './ProjectFilter.module.css';

const VIEWS = ['gallery', 'list'] as const;
type View = (typeof VIEWS)[number];
type Order = 'featured' | 'recent';

/** What the tray needs to know about a project to sort it, filter it and list it. */
export interface FilterEntry {
  slug: string;
  name: string;
  href: string;
  sector: string;
  /** The domain from the short list: the group its folder is filed under. */
  domain: string;
  shade: number;
  tags: string[];
  date?: string;
  dateLabel: string;
  isoDate?: string;
  status: string;
}

/** The tray's wording, already in the page's language: `{n}` stands for the number of projects. */
export interface FilterCopy {
  countOne: string;
  countMany: string;
  archives: string;
  archivesIntro: string;
  studies: string;
  others: string;
  filterAll: string;
  filterEmpty: string;
  filterLabel: string;
  reset: string;
  searchHint: string;
  searchLabel: string;
  sectorAll: string;
  sectorLabel: string;
  sortFeatured: string;
  sortLabel: string;
  sortRecent: string;
  view: string;
  viewGallery: string;
  viewList: string;
}

interface Props {
  copy: FilterCopy;
  locale: string;
  studies: FilterEntry[];
  others: FilterEntry[];
  archived: FilterEntry[];
  /** Every card, drawn on the server: the tray only orders and hides them. */
  tiles: Record<string, ReactNode>;
  /** What each folder holds on a phone. */
  folders: Record<string, ReactNode>;
}

// The chosen view is remembered between visits.
const viewStore = {
  listeners: new Set<() => void>(),
  subscribe(listener: () => void) {
    viewStore.listeners.add(listener);
    return () => viewStore.listeners.delete(listener);
  },
  get(): View {
    try {
      const saved = localStorage.getItem('projects-view') as View | null;
      return saved && VIEWS.includes(saved) ? saved : 'gallery';
    } catch {
      return 'gallery';
    }
  },
  set(view: View) {
    try {
      localStorage.setItem('projects-view', view);
    } catch {
      // Private browsing: the choice lasts for this page only.
    }
    viewStore.listeners.forEach((listener) => listener());
  },
};

// The filters live in the address too, so a filtered list can be shared or bookmarked.
const TECH_PARAM = 'tech';
const SECTOR_PARAM = 'secteur';
const QUERY_PARAM = 'q';

/** Lower case and without accents, so « resto » finds « Restô » and « medical » finds « médical ». */
const fold = (text: string) =>
  text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();

/** Projects as a gallery or a compact list, narrowed by sector and technology. */
export function ProjectFilter({ copy, locale, studies, others, archived, tiles, folders }: Props) {
  const [tag, setTag] = useState<string | null>(null);
  const [sector, setSector] = useState('');
  const [query, setQuery] = useState('');
  const [order, setOrder] = useState<Order>('featured');
  const view = useSyncExternalStore(viewStore.subscribe, viewStore.get, () => 'gallery' as View);

  const live = useMemo(() => [...studies, ...others], [studies, others]);
  const tags = useMemo(() => allTags(live.map((project) => project.tags)), [live]);
  const sectors = [...new Set(live.map((project) => project.sector).filter(Boolean))].sort((a, b) => a.localeCompare(b, locale));

  // A shared address opens on its filters; unknown values are ignored.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const wantedTag = params.get(TECH_PARAM);
    const wantedSector = params.get(SECTOR_PARAM);
    const wantedQuery = params.get(QUERY_PARAM);
    const knownTag = wantedTag ? tags.find((t) => t.toLowerCase() === wantedTag.toLowerCase()) : undefined;
    const knownSector = wantedSector ? sectors.find((s) => s.toLowerCase() === wantedSector.toLowerCase()) : undefined;
    // Reading the address can only happen in the browser, after the first render.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (knownTag) setTag(knownTag);
    if (knownSector) setSector(knownSector);
    if (wantedQuery) setQuery(wantedQuery.slice(0, 60));
    // Only on arrival: later changes come from the tray itself.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const url = new URL(window.location.href);
    if (tag) url.searchParams.set(TECH_PARAM, tag.toLowerCase());
    else url.searchParams.delete(TECH_PARAM);
    if (sector) url.searchParams.set(SECTOR_PARAM, sector.toLowerCase());
    else url.searchParams.delete(SECTOR_PARAM);
    if (query.trim()) url.searchParams.set(QUERY_PARAM, query.trim());
    else url.searchParams.delete(QUERY_PARAM);
    if (url.href !== window.location.href) window.history.replaceState(window.history.state, '', url);
  }, [tag, sector, query]);

  // Every word typed must appear somewhere in the name, the sector or a technology.
  const words = fold(query).split(/\s+/).filter(Boolean);
  const matches = (project: FilterEntry) => {
    if (words.length === 0) return true;
    const haystack = fold([project.name, project.sector, ...project.tags].join(' '));
    return words.every((word) => haystack.includes(word));
  };
  const hasTag = (project: FilterEntry, name: string) => project.tags.some((t) => t.toLowerCase() === name.toLowerCase());
  const keep = (project: FilterEntry) => (!tag || hasTag(project, tag)) && (!sector || project.sector === sector) && matches(project);
  // Each chip says how many projects it would show with the other filters as they are.
  const pool = live.filter((project) => (!sector || project.sector === sector) && matches(project));
  const tagCount = (name: string) => pool.filter((project) => hasTag(project, name)).length;
  const recent = order === 'recent';
  // "Most recent" puts every project in one run, newest first.
  const shownStudies = recent ? [] : studies.filter(keep);
  const shownOthers = recent ? byRecent(live.filter(keep)) : others.filter(keep);
  const total = shownStudies.length + shownOthers.length;
  const filtered = Boolean(tag || sector || words.length);
  const count = (total > 1 ? copy.countMany : copy.countOne).replace('{n}', String(total));

  const wall = (list: FilterEntry[]) =>
    view === 'gallery' ? (
      <div className={styles.gallery}>
        {list.map((project) => (
          <div key={project.slug} className={styles.cell}>
            {tiles[project.slug]}
          </div>
        ))}
      </div>
    ) : (
      <ol className={styles.list}>
        {list.map((project) => (
          <li key={project.slug} className={styles.row}>
            <Link className={styles.rowName} href={project.href}>
              {project.name}
            </Link>
            <span className={styles.rowSector}>{project.sector}</span>
            <span className={styles.rowMeta}>
              {project.status ? <span className={styles.rowStatus}>{project.status}</span> : null}
              {project.dateLabel ? <time dateTime={project.isoDate}>{project.dateLabel}</time> : null}
            </span>
          </li>
        ))}
      </ol>
    );

  // On a phone the gallery is a drawer: the projects filed by domain, one folder open at a time.
  const kept = [...shownStudies, ...shownOthers];
  const drawers = recent
    ? [{ name: '', list: kept }]
    : [...new Set(kept.map((project) => project.domain))].map((name) => ({ name, list: kept.filter((project) => project.domain === name) }));
  const cabinet =
    view === 'gallery' && total > 0 ? (
      <div className={styles.cabinet}>
        {drawers.map(({ name, list }) => (
          <section key={name} aria-label={name || copy.sortRecent}>
            <h2 className={styles.drawerName}>{name || copy.sortRecent}</h2>
            {list.map((project) => (
              <details key={project.slug} className={styles.folder} name="dossiers" data-shade={project.shade}>
                <summary className={styles.folderTab}>
                  <h3>{project.name}</h3>
                  {project.dateLabel ? <time dateTime={project.isoDate}>{project.dateLabel}</time> : null}
                </summary>
                {folders[project.slug]}
              </details>
            ))}
          </section>
        ))}
      </div>
    ) : null;

  return (
    <>
      <div className={styles.bar}>
        <label className={`${styles.select} ${styles.search}`}>
          <span className={styles.legend}>{copy.searchLabel}</span>
          <input
            type="search"
            value={query}
            placeholder={copy.searchHint}
            maxLength={60}
            autoComplete="off"
            enterKeyHint="search"
            onChange={(event) => setQuery(event.target.value)}
          />
        </label>

        {sectors.length > 1 ? (
          <label className={`${styles.select} ${styles.sector}`}>
            <span className={styles.legend}>{copy.sectorLabel}</span>
            <select value={sector} onChange={(event) => setSector(event.target.value)}>
              <option value="">{copy.sectorAll}</option>
              {sectors.map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>
          </label>
        ) : null}

        <label className={`${styles.select} ${styles.order}`}>
          <span className={styles.legend}>{copy.sortLabel}</span>
          <select value={order} onChange={(event) => setOrder(event.target.value as Order)}>
            <option value="featured">{copy.sortFeatured}</option>
            <option value="recent">{copy.sortRecent}</option>
          </select>
        </label>

        <div className={styles.views} role="group" aria-label={copy.view}>
          {VIEWS.map((name) => (
            <button key={name} type="button" className={styles.chip} aria-pressed={view === name} onClick={() => viewStore.set(name)}>
              {name === 'list' ? copy.viewList : copy.viewGallery}
            </button>
          ))}
        </div>
      </div>

      {tags.length > 0 ? (
        <div className={styles.tags} role="group" aria-label={copy.filterLabel}>
          <span className={styles.legend}>{copy.filterLabel}</span>
          <div className={styles.tagRow}>
            <button type="button" className={styles.chip} aria-pressed={tag === null} onClick={() => setTag(null)}>
              {copy.filterAll}
              <span className={styles.chipCount} aria-hidden="true">
                {pool.length}
              </span>
            </button>
            {tags.map((t) => {
              const n = tagCount(t);
              return (
                <button
                  key={t}
                  type="button"
                  className={styles.chip}
                  aria-pressed={tag === t}
                  data-none={n === 0 && tag !== t ? '' : undefined}
                  onClick={() => setTag(tag === t ? null : t)}
                >
                  {t}
                  <span className={styles.chipCount} aria-hidden="true">
                    {n}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      ) : null}

      <p className={styles.count} aria-live="polite">
        {count}
        {filtered ? (
          <button
            type="button"
            className={styles.reset}
            onClick={() => {
              setTag(null);
              setSector('');
              setQuery('');
            }}
          >
            {copy.reset}
          </button>
        ) : null}
      </p>

      {total === 0 ? <p className={styles.empty}>{copy.filterEmpty}</p> : null}

      {cabinet}

      {shownStudies.length > 0 ? (
        <section className={cabinet ? styles.wide : undefined} aria-labelledby="studies-title">
          <h2 id="studies-title" className={`${styles.subhead} ${styles.first}`}>
            {copy.studies}
          </h2>
          {wall(shownStudies)}
        </section>
      ) : null}

      {shownOthers.length > 0 ? (
        <section className={cabinet ? styles.wide : undefined} aria-labelledby="others-title">
          <h2 id="others-title" className={`${styles.subhead} ${shownStudies.length === 0 ? styles.first : ''}`}>
            {recent ? copy.sortRecent : copy.others}
          </h2>
          {wall(shownOthers)}
        </section>
      ) : null}

      {archived.length > 0 && !filtered ? (
        <details className={styles.archives}>
          <summary className={styles.subhead}>
            {copy.archives} ({archived.length})
          </summary>
          <p className={styles.legend}>{copy.archivesIntro}</p>
          <ul className={wallStyles.lines}>
            {archived.map((project) => (
              <li key={project.slug} className={wallStyles.line}>
                <Link className={wallStyles.lineMain} href={project.href}>
                  {project.name}
                </Link>
                <span className={wallStyles.lineSide}>{[project.sector, project.dateLabel].filter(Boolean).join(' · ')}</span>
              </li>
            ))}
          </ul>
        </details>
      ) : null}
    </>
  );
}
