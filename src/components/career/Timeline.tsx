import { Icon } from '@/components/ui/Icon';
import { PlaceLogo } from '@/components/ui/PlaceLogo';
import type { PlaceMark } from '@/lib/logos';
import styles from './Timeline.module.css';

export interface TimelineEntry {
  id: string;
  year: string;
  period: string;
  title: string;
  place: string;
  mark: PlaceMark;
  details?: string[];
  tech?: string[];
}

export interface TimelineGroup {
  id: string;
  title: string;
  entries: TimelineEntry[];
}

/**
 * The career in two columns, experience and schooling, most recent first:
 * the period on the left with a node, the role and the place on the right.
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
                  <p className={styles.period}>{entry.period}</p>
                </div>
                <div className={styles.body}>
                  <div className={styles.mark}>
                    <PlaceLogo mark={entry.mark} />
                  </div>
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
