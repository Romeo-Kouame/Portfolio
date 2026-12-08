import type { Content } from '@/lib/content';
import { getCopy } from '@/lib/copy';
import { formatPeriod } from '@/lib/format';
import { pick } from '@/lib/i18n';
import type { Lang } from '@/lib/types';
import styles from './Sections.module.css';

/** Experience entries as the lines of a statement. */
export function ExperienceLedger({ lang, content, limit, detailed = false }: { lang: Lang; content: Content; limit?: number; detailed?: boolean }) {
  const copy = getCopy(lang);
  const entries = typeof limit === 'number' ? content.experiences.slice(0, limit) : content.experiences;
  return (
    <ol className={styles.ledger}>
      {entries.map((item) => {
        return (
          <li key={item.id} className={styles.entry}>
            <span className={styles.period}>{formatPeriod(item.startYear, item.endYear, lang, copy.career.present)}</span>
            <h3 className={styles.entryTitle}>{pick(item.jobtitle, lang)}</h3>
            <span className={styles.place}>{item.company}</span>
            {detailed ? <ExperienceDetails lang={lang} item={item} /> : null}
          </li>
        );
      })}
    </ol>
  );
}

// Optional details typed in the admin: shown only when they exist.
function ExperienceDetails({ lang, item }: { lang: Lang; item: Content['experiences'][number] }) {
  const lines = [item.context, item.role, item.responsibilities, item.results].map((value) => pick(value, lang)).filter(Boolean);
  const tech = item.technologies || [];
  if (lines.length === 0 && tech.length === 0) return null;
  return (
    <div className={styles.details}>
      {lines.map((line) => (
        <p key={line}>{line}</p>
      ))}
      {tech.length > 0 ? <p className={styles.detailsTech}>{tech.join(' · ')}</p> : null}
    </div>
  );
}

export function EducationLedger({ lang, content, limit }: { lang: Lang; content: Content; limit?: number }) {
  const copy = getCopy(lang);
  const entries = typeof limit === 'number' ? content.education.slice(0, limit) : content.education;
  return (
    <ol className={styles.ledger}>
      {entries.map((item) => {
        const field = pick(item.field, lang);
        const thesis = pick(item.thesis, lang);
        return (
          <li key={item.id} className={styles.entry}>
            <span className={styles.period}>{formatPeriod(item.startYear, item.endYear, lang, copy.career.present)}</span>
            <h3 className={styles.entryTitle}>
              {pick(item.diploma, lang) || pick(item.course, lang)}
              {field ? <>, {field}</> : null}
            </h3>
            <span className={styles.place}>{pick(item.institution, lang)}</span>
            {thesis ? (
              <p className={styles.thesis}>
                <span className="mono">{copy.career.thesis} · </span>
                {thesis}
              </p>
            ) : null}
          </li>
        );
      })}
    </ol>
  );
}
