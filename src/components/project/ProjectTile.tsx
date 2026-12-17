import Image from 'next/image';
import Link from 'next/link';
import { ViewTransition } from 'react';
import { modelFor } from '@/components/brick/geometry';
import { Model } from '@/components/brick/Model';
import { Icon } from '@/components/ui/Icon';
import { getCopy } from '@/lib/copy';
import { firstSentence, shortName } from '@/lib/format';
import { type CardProject, coverImage, projectSummary } from '@/lib/gallery';
import { localePath, pick } from '@/lib/i18n';
import { blurProps, canOptimize } from '@/lib/image';
import type { Lang } from '@/lib/types';
import styles from './ProjectTile.module.css';

/** A card names this many technologies at most; the case study lists them all. */
const TECH = 3;

interface Props {
  project: CardProject;
  lang: Lang;
  /**
   * The lead project opens the gallery large; a card alone on its row is wide.
   * Without one, the card takes the size of the cell it is placed in ([data-size] around it).
   */
  size?: 'large' | 'wide' | 'regular';
  headingLevel?: 'h2' | 'h3';
  /** In /admin, links lead nowhere: the card is only a preview. */
  inert?: boolean;
}

/**
 * A set box: the screen (or, without one, the set's model), the name, one
 * sentence, three of its parts. Delivered sets show their piece clicked
 * flush; the others still have it hovering. The whole box leads to the study.
 */
export function ProjectTile({ project, lang, size, headingLevel: Heading = 'h3', inert = false }: Props) {
  const copy = getCopy(lang);
  const name = shortName(project);
  const sector = pick(project.sector, lang) || pick(project.domain, lang);
  const summary = firstSentence(projectSummary(project, lang));
  const image = coverImage(project, lang);
  const href = inert ? '#' : localePath(lang, `/projets/${project.slug}`);
  const tags = (project.tags || []).slice(0, TECH);
  const status = project.status ? copy.status[project.status] : '';
  const delivered = project.status === 'delivered';

  return (
    <article className={styles.tile} data-size={size} data-parts={project.parts || undefined} data-seat-host="">
      <div className={styles.media}>
        {image ? (
          <div className={styles.screen}>
            <ViewTransition name={inert ? undefined : `project-${project.slug}`} share="project" default="none">
              <Image
                className={styles.image}
                src={image.url}
                alt={image.alt}
                fill
                sizes={size === 'regular' ? '(min-width: 60rem) 45vw, 100vw' : '(min-width: 60rem) 60vw, 100vw'}
                unoptimized={!canOptimize(image.url)}
                {...blurProps(image.blur)}
              />
            </ViewTransition>
          </div>
        ) : (
          <div className={styles.cover} aria-hidden="true">
            <Model bricks={modelFor(`${sector} ${project.projectName}`)} unit={20} lift={1.8} className={styles.model} />
          </div>
        )}
        {status ? (
          <span className={styles.status} data-done={delivered}>
            <span className={styles.stud} aria-hidden="true" />
            {status}
          </span>
        ) : null}
      </div>

      <div className={styles.caption}>
        <Heading className={styles.name}>
          <Link className={styles.link} href={href} tabIndex={inert ? -1 : undefined} data-seat-trigger="">
            {name}
            <Icon name="arrowRight" size={26} className={styles.arrow} />
          </Link>
        </Heading>
        {sector ? <p className={styles.sector}>{sector}</p> : null}
        {summary ? <p className={styles.summary}>{summary}</p> : null}
        {tags.length > 0 ? (
          <ul className={styles.tech} aria-label={copy.project.stack}>
            {tags.map((tag) => (
              <li key={tag}>{tag}</li>
            ))}
          </ul>
        ) : null}
      </div>
    </article>
  );
}
