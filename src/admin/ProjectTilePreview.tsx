'use client';

import { FolderCard } from '@/components/project/FolderCard';
import { ProjectTile } from '@/components/project/ProjectTile';
import { hookOf } from '@/lib/approach';
import type { SluggedProject } from '@/lib/content';
import { firstSentence, shortName } from '@/lib/format';
import type { Entry } from './types';

// Past these, the sentence takes a fourth line on a phone and the name runs out of its tab.
const MAX_SENTENCE = 90;
const MAX_NAME = 22;

/** The project as it will look on a phone and in the /projets gallery, updated while typing. */
export function ProjectTilePreview({ entry }: { entry: Entry }) {
  const project = { ...entry, id: Number(entry.id) || 0, projectName: String(entry.projectName || 'Nom du projet'), slug: 'apercu' } as SluggedProject;
  const name = shortName(project);
  const sentence = firstSentence(hookOf(project, 'fr'));
  const warnings = [
    ...(sentence.length > MAX_SENTENCE ? [`La phrase de la carte fait ${sentence.length} signes : vise ${MAX_SENTENCE} au plus.`] : []),
    ...(name.length > MAX_NAME ? [`Le nom fait ${name.length} signes : l’onglet le coupera après ${MAX_NAME} environ.`] : []),
  ];
  return (
    <div className="admin-tile-preview">
      <p className="admin-field--hint">Sur téléphone : le dossier, avec le nom sur l’onglet, la capture et le problème en une phrase.</p>
      <div className="admin-tile-preview--stage admin-tile-preview--phone">
        <p className="admin-tile-preview--tab">{name}</p>
        <div className="admin-tile-preview--folder">
          <FolderCard project={project} lang="fr" inert />
        </div>
      </div>
      {warnings.map((warning) => (
        <p key={warning} className="admin-gap">
          {warning}
        </p>
      ))}
      <div className="admin-tile-preview--wide">
        <p className="admin-field--hint">Sur grand écran, dans la galerie : la capture, le nom, le domaine et la première phrase du résumé.</p>
        <div className="admin-tile-preview--stage">
          <ProjectTile project={project} lang="fr" inert />
        </div>
      </div>
    </div>
  );
}
