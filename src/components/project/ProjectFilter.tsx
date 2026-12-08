'use client';

import Link from 'next/link';
import { useMemo, useState, useSyncExternalStore } from 'react';
import wallStyles from '@/components/home/Sections.module.css';
import type { SluggedProject } from '@/lib/content';
import { getCopy } from '@/lib/copy';
import { formatMonth, isoMonth, receiptRef, shortName } from '@/lib/format';
import { localePath, pick } from '@/lib/i18n';
import { allTags } from '@/lib/tech';
import type { Lang } from '@/lib/types';
import { ProjectReceipt } from './ProjectReceipt';
import styles from './ProjectFilter.module.css';

const TILTS = [-1.2, 0.8, -0.5, 1.1, -0.9, 0.6];
type View = 'receipts' | 'list';

interface Props {
  lang: Lang;
  featured: SluggedProject[];
  others: SluggedProject[];
  archived: SluggedProject[];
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
      return localStorage.getItem('projects-view') === 'list' ? 'list' : 'receipts';
    } catch {
      return 'receipts';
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

/** Projects as a wall of receipts or a compact list, narrowed by sector and technology. */
export function ProjectFilter({ lang, featured, others, archived }: Props) {
  const copy = getCopy(lang);
  const [tag, setTag] = useState<string | null>(null);
  const [sector, setSector] = useState('');
  const view = useSyncExternalStore(viewStore.subscribe, viewStore.get, () => 'receipts' as View);

  const sectorOf = (project: SluggedProject) => pick(project.sector, lang) || pick(project.domain, lang);
  const live = useMemo(() => [...featured, ...others], [featured, others]);
  const tags = useMemo(() => allTags(live.map((project) => project.tags)), [live]);
  const sectors = [...new Set(live.map(sectorOf).filter(Boolean))].sort((a, b) => a.localeCompare(b, lang));

  const keep = (project: SluggedProject) =>
    (!tag || (project.tags || []).some((t) => t.toLowerCase() === tag.toLowerCase())) && (!sector || sectorOf(project) === sector);
  const shownFeatured = featured.filter(keep);
  const shownOthers = others.filter(keep);
  const total = shownFeatured.length + shownOthers.length;
  const filtered = Boolean(tag || sector);

  const wall = (list: SluggedProject[]) =>
    view === 'list' ? (
      <ol className={styles.list}>
        {list.map((project) => {
          const date = formatMonth(project.date, lang, copy.career.present);
          const status = project.status ? copy.status[project.status] : '';
          return (
            <li key={project.slug} className={styles.row}>
              <span className={`mono ${styles.ref}`}>{receiptRef(project)}</span>
              <Link className={styles.rowName} href={localePath(lang, `/projets/${project.slug}`)}>
                {shortName(project)}
              </Link>
              <span className={styles.rowSector}>{sectorOf(project)}</span>
              <span className={`mono ${styles.rowMeta}`}>
                {status ? <span className={styles.rowStatus}>{status}</span> : null}
                {date ? <time dateTime={isoMonth(project.date)}>{date}</time> : null}
              </span>
            </li>
          );
        })}
      </ol>
    ) : (
      <div className={styles.masonry}>
        {list.map((project, i) => (
          <ProjectReceipt key={project.slug} project={project} lang={lang} tilt={TILTS[i % TILTS.length]} />
        ))}
      </div>
    );

  return (
    <>
      <div className={styles.bar}>
        {sectors.length > 1 ? (
          <label className={styles.select}>
            <span className={styles.legend}>{copy.projects.sectorLabel}</span>
            <select value={sector} onChange={(event) => setSector(event.target.value)}>
              <option value="">{copy.projects.sectorAll}</option>
              {sectors.map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>
          </label>
        ) : null}

        <div className={styles.views} role="group" aria-label={copy.projects.view}>
          {(['receipts', 'list'] as const).map((name) => (
            <button key={name} type="button" className={styles.chip} aria-pressed={view === name} onClick={() => viewStore.set(name)}>
              {name === 'list' ? copy.projects.viewList : copy.projects.viewReceipts}
            </button>
          ))}
        </div>
      </div>

      {tags.length > 0 ? (
        <div className={styles.tags} role="group" aria-label={copy.projects.filterLabel}>
          <span className={styles.legend}>{copy.projects.filterLabel}</span>
          <button type="button" className={styles.chip} aria-pressed={tag === null} onClick={() => setTag(null)}>
            {copy.projects.filterAll}
          </button>
          {tags.map((t) => (
            <button key={t} type="button" className={styles.chip} aria-pressed={tag === t} onClick={() => setTag(tag === t ? null : t)}>
              {t}
            </button>
          ))}
        </div>
      ) : null}

      <p className={styles.count} aria-live="polite">
        {copy.projects.count(total)}
        {filtered ? (
          <button
            type="button"
            className={styles.reset}
            onClick={() => {
              setTag(null);
              setSector('');
            }}
          >
            {copy.projects.reset}
          </button>
        ) : null}
      </p>

      {total === 0 ? <p className={styles.empty}>{copy.projects.filterEmpty}</p> : null}

      {shownFeatured.length > 0 ? (
        <section aria-labelledby="featured-title">
          <h2 id="featured-title" className={`${styles.subhead} ${styles.first}`}>
            {copy.projects.featured}
          </h2>
          {wall(shownFeatured)}
        </section>
      ) : null}

      {shownOthers.length > 0 ? (
        <section aria-labelledby="others-title">
          <h2 id="others-title" className={styles.subhead}>
            {copy.projects.others}
          </h2>
          {wall(shownOthers)}
        </section>
      ) : null}

      {archived.length > 0 && !filtered ? (
        <details className={styles.archives}>
          <summary className={styles.subhead}>
            {copy.projects.archives} <span className="mono">({archived.length})</span>
          </summary>
          <p className={styles.legend}>{copy.projects.archivesIntro}</p>
          <ul className={wallStyles.ledger}>
            {archived.map((project) => (
              <li key={project.slug} className={wallStyles.entry}>
                <span className={wallStyles.period}>{formatMonth(project.date, lang, copy.career.present)}</span>
                <Link className={wallStyles.entryTitle} href={localePath(lang, `/projets/${project.slug}`)}>
                  {shortName(project)}
                </Link>
                <span className={wallStyles.place}>{sectorOf(project)}</span>
              </li>
            ))}
          </ul>
        </details>
      ) : null}
    </>
  );
}
