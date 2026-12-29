'use client';

import { ProjectCard } from '@/components/project/ProjectCard';
import { hookOf } from '@/lib/approach';
import { cardPoints } from '@/lib/card';
import type { SluggedProject } from '@/lib/content';
import { firstSentence, shortName, slugify } from '@/lib/format';
import type { Entry } from './types';

// Past these, the sentence takes a fourth line on a phone and a point a third one.
const MAX_SENTENCE = 90;
const MAX_POINT = 55;

/** The project's card as it will look, on the home page and on /projets, updated while typing. */
export function ProjectTilePreview({ entry }: { entry: Entry }) {
  const projectName = String(entry.projectName || 'Nom du projet');
  const project = { ...entry, id: Number(entry.id) || 0, projectName, slug: slugify(shortName({ projectName })) } as SluggedProject;
  const sentence = firstSentence(hookOf(project, 'fr'));
  const points = cardPoints(project, 'fr');
  const long = points.find((point) => point.length > MAX_POINT);
  const warnings = [
    ...(sentence.length > MAX_SENTENCE ? [`La phrase de la carte fait ${sentence.length} signes : vise ${MAX_SENTENCE} au plus.`] : []),
    ...(points.length < 3 ? ['Il manque des points : écris-en trois dans « En trois points ».'] : []),
    ...(long ? [`Le point « ${long.slice(0, 24)}… » est long : vise 45 signes.`] : []),
  ];
  return (
    <div className="admin-tile-preview">
      <p className="admin-field--hint">Sa carte sur le site : la capture, le nom, une phrase et trois points.</p>
      <div className="admin-tile-preview--stage">
        <ProjectCard project={project} lang="fr" inert />
      </div>
      {warnings.map((warning) => (
        <p key={warning} className="admin-gap">
          {warning}
        </p>
      ))}
    </div>
  );
}
