'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useRef, ViewTransition, type PointerEvent } from 'react';
import { FlockFigure } from '@/components/sky/FlockFigure';
import { Icon } from '@/components/ui/Icon';
import type { SluggedProject } from '@/lib/content';
import { getCopy } from '@/lib/copy';
import { firstSentence, shortName } from '@/lib/format';
import { figureFor } from '@/lib/flight/figures';
import { coverImage, projectSummary, toneFor } from '@/lib/gallery';
import { localePath, pick } from '@/lib/i18n';
import { blurProps, canOptimize } from '@/lib/image';
import type { Lang } from '@/lib/types';
import styles from './ProjectTile.module.css';

/** A card names this many technologies at most; the case study lists them all. */
const TECH = 3;

interface Props {
  project: SluggedProject;
  lang: Lang;
  /** The lead project opens the gallery large; a card alone on its row is wide. */
  size?: 'large' | 'wide' | 'regular';
  headingLevel?: 'h2' | 'h3';
  /** In /admin, links lead nowhere: the card is only a preview. */
  inert?: boolean;
}

/**
 * A gallery card: the screen, the name, one sentence and three technologies.
 * The whole card leads to the case study.
 */
export function ProjectTile({ project, lang, size = 'regular', headingLevel: Heading = 'h3', inert = false }: Props) {
  const copy = getCopy(lang);
  const ref = useRef<HTMLElement>(null);
  const name = shortName(project);
  const sector = pick(project.sector, lang) || pick(project.domain, lang);
  const summary = firstSentence(projectSummary(project, lang));
  const image = coverImage(project, lang);
  const href = inert ? '#' : localePath(lang, `/projets/${project.slug}`);
  const tags = (project.tags || []).slice(0, TECH);

  // Where the mouse is on the card, from -1 to 1 on each axis; the CSS leans the card.
  const lean = (event: PointerEvent<HTMLElement>) => {
    const card = ref.current;
    if (!card || event.pointerType !== 'mouse') return;
    const box = card.getBoundingClientRect();
    card.style.setProperty('--x', (((event.clientX - box.left) / box.width) * 2 - 1).toFixed(3));
    card.style.setProperty('--y', (((event.clientY - box.top) / box.height) * 2 - 1).toFixed(3));
  };
  const rest = () => {
    ref.current?.style.removeProperty('--x');
    ref.current?.style.removeProperty('--y');
  };

  return (
    <article ref={ref} className={styles.tile} data-size={size} onPointerMove={lean} onPointerLeave={rest}>
      <div className={styles.media} data-frame={image ? '' : undefined} data-reveal="">
        {image ? (
          <div className={styles.screen}>
            <ViewTransition name={inert ? undefined : `project-${project.slug}`} share="project" default="none">
              <Image
                className={styles.image}
                src={image.url}
                alt={image.alt}
                fill
                sizes={size === 'regular' ? '(min-width: 60rem) 45vw, 100vw' : '(min-width: 60rem) 66vw, 100vw'}
                unoptimized={!canOptimize(image.url)}
                {...blurProps(image.blur)}
              />
            </ViewTransition>
          </div>
        ) : (
          <div className={styles.cover} data-hour={toneFor(sector || name)} data-scatter="" aria-hidden="true">
            <FlockFigure name={figureFor(`${sector} ${pick(project.domain, lang)} ${project.projectName}`)} className={styles.figure} />
          </div>
        )}
      </div>

      <div className={styles.caption}>
        <Heading className={styles.name}>
          <Link className={styles.link} href={href} tabIndex={inert ? -1 : undefined}>
            {name}
            <Icon name="arrowRight" size={22} className={styles.arrow} />
          </Link>
        </Heading>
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
