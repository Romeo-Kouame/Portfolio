'use client';

import { ProjectTile } from '@/components/project/ProjectTile';
import type { SluggedProject } from '@/lib/content';
import type { Entry } from './types';

/** The project as it will look in the /projets gallery, updated while typing. */
export function ProjectTilePreview({ entry }: { entry: Entry }) {
  const project = { ...entry, id: Number(entry.id) || 0, projectName: String(entry.projectName || 'Nom du projet'), slug: 'apercu' } as SluggedProject;
  return (
    <div className="admin-tile-preview">
      <p className="admin-field--hint">Aperçu dans la galerie : survolez la vignette ou cliquez sur « + » pour voir l’essentiel.</p>
      <div className="admin-tile-preview--stage">
        <ProjectTile project={project} lang="fr" inert />
      </div>
    </div>
  );
}
