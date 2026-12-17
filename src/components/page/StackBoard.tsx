import { Bat } from '@/components/sky/Bat';
import type { Content } from '@/lib/content';
import { getCopy } from '@/lib/copy';
import { pick } from '@/lib/i18n';
import { usesSkill } from '@/lib/tech';
import type { Lang } from '@/lib/types';
import styles from './StackBoard.module.css';

const ORDER = ['backend', 'frontend', 'database', 'devops', 'design', 'other'];

/** The stack by area. No gauges: one bat per project of this portfolio that uses the tool. */
export function StackBoard({ lang, content }: { lang: Lang; content: Content }) {
  const copy = getCopy(lang).career;
  const groups = ORDER.map((category) => ({
    category,
    skills: content.skills.filter((skill) => (ORDER.includes(skill.category || '') ? skill.category : 'other') === category),
  })).filter((group) => group.skills.length > 0);

  return (
    <div className={styles.board}>
      {groups.map((group) => (
        <section key={group.category} className={styles.group} aria-labelledby={`stack-${group.category}`}>
          <h3 id={`stack-${group.category}`} className={styles.title}>
            {copy.categories[group.category] || group.category}
          </h3>
          <ul className={styles.list}>
            {group.skills.map((skill) => {
              const used = content.projects.filter((project) => usesSkill(project.tags, skill.name)).length;
              const desc = pick(skill.description, lang);
              return (
                <li key={skill.id} className={styles.item}>
                  <span className={styles.name}>{skill.name}</span>
                  {desc ? <span className={styles.desc}>{desc}</span> : null}
                  {used > 0 ? (
                    <span className={styles.used}>
                      {Array.from({ length: used }, (_, i) => (
                        <Bat key={i} />
                      ))}
                      <span>{copy.usedIn(used)}</span>
                    </span>
                  ) : null}
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}
