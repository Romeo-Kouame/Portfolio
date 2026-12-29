import Image from 'next/image';
import Link from 'next/link';
import { Icon } from '@/components/ui/Icon';
import { hookOf } from '@/lib/approach';
import { getCopy } from '@/lib/copy';
import { firstSentence, shortName } from '@/lib/format';
import { type CardProject, coverImage } from '@/lib/gallery';
import { localePath } from '@/lib/i18n';
import { blurProps, canOptimize } from '@/lib/image';
import type { Lang } from '@/lib/types';
import styles from './FolderCard.module.css';

/** What a project's folder holds on a phone: a picture, one sentence, one link. The name is on its tab. */
export function FolderCard({ project, lang, inert = false }: { project: CardProject; lang: Lang; inert?: boolean }) {
  const copy = getCopy(lang);
  const image = coverImage(project, lang);
  const sentence = firstSentence(hookOf(project, lang));
  return (
    <div className={styles.inside}>
      {image ? (
        <div className={styles.shot}>
          <Image className={styles.image} src={image.url} alt={image.alt} fill sizes="100vw" unoptimized={!canOptimize(image.url)} {...blurProps(image.blur)} />
        </div>
      ) : null}
      {sentence ? <p className={styles.sentence}>{sentence}</p> : null}
      <Link className={styles.open} href={inert ? '#' : localePath(lang, `/projets/${project.slug}`)} tabIndex={inert ? -1 : undefined}>
        <span className={styles.icon} aria-hidden="true">
          <Icon name="arrowUpRight" size={18} />
        </span>
        {copy.projects.readCase}
        <span className="visually-hidden"> : {shortName(project)}</span>
      </Link>
    </div>
  );
}
