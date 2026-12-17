import { TrackedLink } from './TrackedLink';
import { Icon } from '@/components/ui/Icon';
import { resumeFor, type Content } from '@/lib/content';
import { getCopy } from '@/lib/copy';
import type { Lang } from '@/lib/types';
import { resumeNote } from '@/server/resume';
import styles from './CvButton.module.css';

interface Props {
  lang: Lang;
  content: Content;
  /** Where on the site it was pressed, for the statistics. */
  from: string;
  label?: string;
  variant?: 'primary' | 'outline';
}

/** The CV, with its format and weight announced before the download. */
export async function CvButton({ lang, content, from, label, variant = 'primary' }: Props) {
  const copy = getCopy(lang);
  const resume = resumeFor(content, lang);
  if (!resume) return null;
  const note = await resumeNote(resume, lang);
  return (
    <TrackedLink href={resume} event="cv_download" eventProps={{ from }} download={copy.cvFile} variant={variant}>
      <Icon name="download" data-motion="down" />
      <span>
        {label || copy.cv}
        {note ? <span className={styles.note}> ({note})</span> : null}
      </span>
    </TrackedLink>
  );
}
