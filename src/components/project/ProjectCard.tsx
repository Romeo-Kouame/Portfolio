import Image from 'next/image';
import Link from 'next/link';
import { ViewTransition } from 'react';
import { modelFor } from '@/components/brick/geometry';
import { Model } from '@/components/brick/Model';
import { Icon } from '@/components/ui/Icon';
import { hookOf } from '@/lib/approach';
import { type CardProject, cardPoints } from '@/lib/card';
import { getCopy } from '@/lib/copy';
import { domainOf } from '@/lib/domains';
import { firstSentence, shortName } from '@/lib/format';
import { coverImage } from '@/lib/gallery';
import { localePath, pick } from '@/lib/i18n';
import { blurProps, canOptimize } from '@/lib/image';
import type { Lang } from '@/lib/types';
import styles from './ProjectCard.module.css';

interface Props {
  project: CardProject;
  lang: Lang;
  /** Which edge colour it takes: its place in the whole list, so it keeps it when the list is filtered. */
  tint?: number;
  /** In /admin, links lead nowhere: the card is only a preview. */
  inert?: boolean;
}

/**
 * The same card everywhere: a coloured edge, the picture, the name, where it stands, one
 * sentence, and three things it lets people do. The whole card leads to the study.
 */
export function ProjectCard({ project, lang, tint = 0, inert = false }: Props) {
  const copy = getCopy(lang);
  const name = shortName(project);
  const domain = pick(domainOf(project), lang);
  const image = coverImage(project, lang);
  const facts = [domain, project.date?.slice(0, 4), project.status ? copy.status[project.status] : ''].filter(Boolean);
  const points = cardPoints(project, lang);
  return (
    <article className={styles.card} data-tint={tint % 6}>
      <div className={styles.inside}>
        <div className={styles.shot}>
          {image ? (
            <ViewTransition name={inert ? undefined : `project-${project.slug}`} share="project" default="none">
              <Image
                className={styles.image}
                src={image.url}
                alt={image.alt}
                fill
                sizes="(min-width: 64rem) 24rem, (min-width: 48rem) 16rem, 6rem"
                unoptimized={!canOptimize(image.url)}
                {...blurProps(image.blur)}
              />
            </ViewTransition>
          ) : (
            <Model bricks={modelFor(`${domain} ${project.projectName}`)} unit={20} lift={1.8} className={styles.model} />
          )}
        </div>
        <div className={styles.head}>
          <h3 className={styles.name}>
            <Link className={styles.link} href={inert ? '#' : localePath(lang, `/projets/${project.slug}`)} tabIndex={inert ? -1 : undefined}>
              {name}
            </Link>
          </h3>
          <p className={styles.facts}>{facts.join(' · ')}</p>
        </div>
        <p className={styles.sentence}>{firstSentence(hookOf(project, lang))}</p>
        <div className={styles.side}>
          {points.length > 0 ? (
            <ul className={styles.points}>
              {points.map((point) => (
                <li key={point}>
                  <span className={styles.tick} aria-hidden="true">
                    <Icon name="check" size={13} />
                  </span>
                  {point}
                </li>
              ))}
            </ul>
          ) : null}
          <span className={styles.open} aria-hidden="true">
            {copy.projects.readCase}
            <Icon name="arrowRight" size={18} />
          </span>
        </div>
      </div>
    </article>
  );
}
