'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useId, useState, ViewTransition, type CSSProperties } from 'react';
import { FlockFigure } from '@/components/sky/FlockFigure';
import { Icon } from '@/components/ui/Icon';
import type { SluggedProject } from '@/lib/content';
import { getCopy } from '@/lib/copy';
import { externalUrl, formatMonth, isoMonth, shortName, truncate } from '@/lib/format';
import { figureFor } from '@/lib/flight/figures';
import { coverImage, projectSummary, toneFor } from '@/lib/gallery';
import { localePath, pick } from '@/lib/i18n';
import { blurProps, canOptimize } from '@/lib/image';
import type { Lang } from '@/lib/types';
import styles from './ProjectTile.module.css';

interface Props {
  project: SluggedProject;
  lang: Lang;
  /** Large tiles span two columns and also show the problem. */
  size?: 'large' | 'regular';
  headingLevel?: 'h2' | 'h3';
  /** In /admin, links lead nowhere: the tile is only a preview. */
  inert?: boolean;
}

/**
 * A gallery tile: the picture (or a small flight shaped after the sector) and
 * the name. Hovering, focusing or tapping "+" brings up the essentials: what it does, for whom,
 * how long, with what, and the two ways in.
 */
export function ProjectTile({ project, lang, size = 'regular', headingLevel: Heading = 'h3', inert = false }: Props) {
  const copy = getCopy(lang);
  const t = copy.projects;
  const [open, setOpen] = useState(false);
  const sheetId = useId();

  const name = shortName(project);
  const sector = pick(project.sector, lang) || pick(project.domain, lang);
  const summary = projectSummary(project, lang);
  const audience = pick(project.audience, lang);
  const problem = size === 'large' ? truncate(pick(project.problem, lang), 150) : '';
  const duration = pick(project.duration, lang);
  const date = formatMonth(project.date, lang, copy.career.present);
  const image = coverImage(project, lang);
  const watch = externalUrl(project.demo) || externalUrl(project.video);
  const href = inert ? '#' : localePath(lang, `/projets/${project.slug}`);
  const tags = (project.tags || []).slice(0, 4);

  // Each line of the sheet rises a little after the previous one.
  let line = 0;
  const rise = () => ({ '--i': line++ }) as CSSProperties;

  return (
    <article className={styles.tile} data-size={size} data-open={open}>
      <div className={styles.media}>
        {image ? (
          <ViewTransition name={inert ? undefined : `project-${project.slug}`} share="project" default="none">
            <Image
              className={styles.image}
              src={image.url}
              alt={image.alt}
              fill
              sizes={size === 'large' ? '(min-width: 60rem) 60vw, 100vw' : '(min-width: 60rem) 45vw, 100vw'}
              unoptimized={!canOptimize(image.url)}
              {...blurProps(image.blur)}
            />
          </ViewTransition>
        ) : (
          <div className={styles.cover} data-hour={toneFor(sector || name)} data-scatter="" aria-hidden="true">
            <FlockFigure name={figureFor(`${sector} ${pick(project.domain, lang)} ${project.projectName}`)} className={styles.figure} />
          </div>
        )}

        <div className={styles.sheet} id={sheetId}>
          {summary ? (
            <p className={styles.summary} style={rise()}>
              {summary}
            </p>
          ) : null}
          {audience || problem || duration ? (
            <dl className={styles.facts} style={rise()}>
              {audience ? (
                <div>
                  <dt>{t.audience}</dt>
                  <dd>{audience}</dd>
                </div>
              ) : null}
              {problem ? (
                <div>
                  <dt>{t.problem}</dt>
                  <dd>{problem}</dd>
                </div>
              ) : null}
              {duration ? (
                <div>
                  <dt>{t.duration}</dt>
                  <dd>{duration}</dd>
                </div>
              ) : null}
            </dl>
          ) : null}
          {tags.length > 0 ? (
            <ul className={styles.tech} aria-label={copy.project.stack} style={rise()}>
              {tags.map((tag) => (
                <li key={tag}>{tag}</li>
              ))}
            </ul>
          ) : null}
          <div className={styles.actions} style={rise()}>
            <Link className={styles.primary} href={href} tabIndex={inert ? -1 : undefined}>
              {t.readCase}
              <Icon name="arrowRight" size={16} />
            </Link>
            {watch ? (
              <a className={styles.secondary} href={watch} target="_blank" rel="noreferrer" tabIndex={inert ? -1 : undefined}>
                {t.watch}
                <Icon name="arrowUpRight" size={16} />
              </a>
            ) : null}
          </div>
        </div>
      </div>

      <div className={styles.caption}>
        <div>
          <Heading className={styles.name}>
            <Link className={styles.nameLink} href={href} tabIndex={inert ? -1 : undefined}>
              {name}
            </Link>
          </Heading>
          <p className={styles.meta}>
            {sector ? <span>{sector}</span> : null}
            {date ? <time dateTime={isoMonth(project.date)}>{date}</time> : null}
          </p>
        </div>
        <button type="button" className={styles.peek} aria-expanded={open} aria-controls={sheetId} onClick={() => setOpen((value) => !value)}>
          <span className={styles.plus} aria-hidden="true" />
          <span className="visually-hidden">{t.peek(name)}</span>
        </button>
      </div>
    </article>
  );
}
