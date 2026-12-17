'use client';

import Link from 'next/link';
import { useMemo, useState, useSyncExternalStore } from 'react';
import wallStyles from '@/components/home/Sections.module.css';
import { getCopy } from '@/lib/copy';
import { formatMonth, isoMonth, shortName } from '@/lib/format';
import { localePath, pick } from '@/lib/i18n';
import { byRecent, type CardProject } from '@/lib/gallery';
import { allTags } from '@/lib/tech';
import type { Lang } from '@/lib/types';
import { ProjectTile } from './ProjectTile';
import styles from './ProjectFilter.module.css';

const VIEWS = ['gallery', 'list'] as const;
type View = (typeof VIEWS)[number];
type Order = 'featured' | 'recent';

interface Props {
  lang: Lang;
  featured: CardProject[];
  others: CardProject[];
  archived: CardProject[];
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

/** Projects as a gallery or a compact list, narrowed by sector and technology. */
/** The lead opens large; then pairs, and a card left alone takes the whole row. */
function tileSize(index: number, count: number, lead: boolean): 'large' | 'wide' | 'regular' {
  if (lead && index === 0) return 'large';
  const paired = lead ? count - 1 : count;
  const at = lead ? index - 1 : index;
  return paired % 2 === 1 && at === paired - 1 ? 'wide' : 'regular';
}

export function ProjectFilter({ lang, featured, others, archived }: Props) {
  const copy = getCopy(lang);
  const [tag, setTag] = useState<string | null>(null);
  const [sector, setSector] = useState('');
  const [order, setOrder] = useState<Order>('featured');
  const view = useSyncExternalStore(viewStore.subscribe, viewStore.get, () => 'gallery' as View);

  const sectorOf = (project: CardProject) => pick(project.sector, lang) || pick(project.domain, lang);
  const live = useMemo(() => [...featured, ...others], [featured, others]);
  const tags = useMemo(() => allTags(live.map((project) => project.tags)), [live]);
  const sectors = [...new Set(live.map(sectorOf).filter(Boolean))].sort((a, b) => a.localeCompare(b, lang));

  const keep = (project: CardProject) =>
    (!tag || (project.tags || []).some((t) => t.toLowerCase() === tag.toLowerCase())) && (!sector || sectorOf(project) === sector);
  const recent = order === 'recent';
  // "Most recent" puts every project in one run, newest first.
  const shownFeatured = recent ? [] : featured.filter(keep);
  const shownOthers = recent ? byRecent(live.filter(keep)) : others.filter(keep);
  const total = shownFeatured.length + shownOthers.length;
  const filtered = Boolean(tag || sector);

  const wall = (list: CardProject[], lead = false) =>
    view === 'gallery' ? (
      <div className={styles.gallery}>
        {list.map((project, i) => (
          <ProjectTile key={project.slug} project={project} lang={lang} size={tileSize(i, list.length, lead)} />
        ))}
      </div>
    ) : (
      <ol className={styles.list}>
        {list.map((project) => {
          const date = formatMonth(project.date, lang, copy.career.present);
          const status = project.status ? copy.status[project.status] : '';
          return (
            <li key={project.slug} className={styles.row}>
              <Link className={styles.rowName} href={localePath(lang, `/projets/${project.slug}`)}>
                {shortName(project)}
              </Link>
              <span className={styles.rowSector}>{sectorOf(project)}</span>
              <span className={styles.rowMeta}>
                {status ? <span className={styles.rowStatus}>{status}</span> : null}
                {date ? <time dateTime={isoMonth(project.date)}>{date}</time> : null}
              </span>
            </li>
          );
        })}
      </ol>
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

        <label className={styles.select}>
          <span className={styles.legend}>{copy.projects.sortLabel}</span>
          <select value={order} onChange={(event) => setOrder(event.target.value as Order)}>
            <option value="featured">{copy.projects.sortFeatured}</option>
            <option value="recent">{copy.projects.sortRecent}</option>
          </select>
        </label>

        <div className={styles.views} role="group" aria-label={copy.projects.view}>
          {VIEWS.map((name) => (
            <button key={name} type="button" className={styles.chip} aria-pressed={view === name} onClick={() => viewStore.set(name)}>
              {name === 'list' ? copy.projects.viewList : copy.projects.viewGallery}
            </button>
          ))}
        </div>
      </div>

      {tags.length > 0 ? (
        <div className={styles.tags} role="group" aria-label={copy.projects.filterLabel}>
          <span className={styles.legend}>{copy.projects.filterLabel}</span>
          <div className={styles.tagRow}>
            <button type="button" className={styles.chip} aria-pressed={tag === null} onClick={() => setTag(null)}>
              {copy.projects.filterAll}
            </button>
            {tags.map((t) => (
              <button key={t} type="button" className={styles.chip} aria-pressed={tag === t} onClick={() => setTag(tag === t ? null : t)}>
                {t}
              </button>
            ))}
          </div>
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
          {wall(shownFeatured, true)}
        </section>
      ) : null}

      {shownOthers.length > 0 ? (
        <section aria-labelledby="others-title">
          <h2 id="others-title" className={`${styles.subhead} ${shownFeatured.length === 0 ? styles.first : ''}`}>
            {recent ? copy.projects.sortRecent : copy.projects.others}
          </h2>
          {wall(shownOthers)}
        </section>
      ) : null}

      {archived.length > 0 && !filtered ? (
        <details className={styles.archives}>
          <summary className={styles.subhead}>
            {copy.projects.archives} ({archived.length})
          </summary>
          <p className={styles.legend}>{copy.projects.archivesIntro}</p>
          <ul className={wallStyles.lines}>
            {archived.map((project) => (
              <li key={project.slug} className={wallStyles.line}>
                <Link className={wallStyles.lineMain} href={localePath(lang, `/projets/${project.slug}`)}>
                  {shortName(project)}
                </Link>
                <span className={wallStyles.lineSide}>
                  {[sectorOf(project), formatMonth(project.date, lang, copy.career.present)].filter(Boolean).join(' · ')}
                </span>
              </li>
            ))}
          </ul>
        </details>
      ) : null}
    </>
  );
}
