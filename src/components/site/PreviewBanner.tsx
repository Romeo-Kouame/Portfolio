import { getCopy } from '@/lib/copy';
import type { Lang } from '@/lib/types';
import styles from './PreviewBanner.module.css';

/** Shown only to the owner while previewing drafts from /admin. */
export function PreviewBanner({ lang }: { lang: Lang }) {
  const copy = getCopy(lang).preview;
  return (
    <div className={styles.banner} role="status" data-print="hide">
      <p>{copy.banner}</p>
      <form action="/api/preview/exit" method="post">
        <button type="submit">{copy.exit}</button>
      </form>
    </div>
  );
}
