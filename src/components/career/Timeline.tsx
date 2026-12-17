import { Icon } from '@/components/ui/Icon';
import styles from './Timeline.module.css';

export interface TimelineEntry {
  id: string;
  year: string;
  period: string;
  title: string;
  place: string;
  details?: string[];
  tech?: string[];
}

export interface TimelineGroup {
  id: string;
  title: string;
  entries: TimelineEntry[];
}

/** A row of studs seen from the front, across the top of a brick. */
function Studs({ id }: { id: string }) {
  return (
    <svg className={styles.studs} width="100%" height="11" aria-hidden="true" focusable="false">
      <defs>
        <pattern id={id} width="30" height="11" patternUnits="userSpaceOnUse" x="7">
          <rect x="1.5" y="1.5" width="17" height="11" rx="2.5" className={styles.stud} />
        </pattern>
      </defs>
      <rect width="100%" height="11" fill={`url(#${id})`} />
    </svg>
  );
}

/**
 * The career as a tower: each role or diploma is a brick laid on the one
 * before it, the most recent on top. Experience bricks are blue, schooling
 * yellow; the period is printed on the brick.
 */
export function Timeline({ groups }: { groups: TimelineGroup[] }) {
  return (
    <div className={styles.timeline}>
      {groups.map((group) => (
        <section key={group.id} className={styles.group} data-kind={group.id} aria-labelledby={`${group.id}-title`}>
          <h3 id={`${group.id}-title`} className={styles.groupTitle}>
            <Icon name={group.id === 'education' ? 'school' : 'briefcase'} size={28} />
            {group.title}
          </h3>
          <ol className={styles.tower}>
            {group.entries.map((entry) => (
              <li key={entry.id} className={styles.entry}>
                <div className={styles.brick}>
                  <Studs id={`studs-${group.id}-${entry.id}`} />
                  <p className={styles.period}>{entry.period}</p>
                </div>
                <div className={styles.body}>
                  <h4 className={styles.title}>{entry.title}</h4>
                  <p className={styles.place}>{entry.place}</p>
                  {entry.details?.map((line) => (
                    <p key={line} className={styles.detail}>
                      {line}
                    </p>
                  ))}
                  {entry.tech?.length ? <p className={styles.tech}>{entry.tech.join(', ')}</p> : null}
                </div>
              </li>
            ))}
          </ol>
        </section>
      ))}
    </div>
  );
}
