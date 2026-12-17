import Link from 'next/link';
import { Bat } from '@/components/sky/Bat';
import type { Content } from '@/lib/content';
import { getCopy } from '@/lib/copy';
import { shortName } from '@/lib/format';
import { localePath, pick } from '@/lib/i18n';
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
              const used = content.projects.filter((project) => usesSkill(project.tags, skill.name));
              const desc = pick(skill.description, lang);
              return (
                <li key={skill.id} className={styles.item}>
                  <span className={styles.name}>{skill.name}</span>
                  {desc ? <span className={styles.desc}>{desc}</span> : null}
                  {used.length > 0 ? (
                    <details className={styles.proof}>
                      <summary className={styles.used}>
                        {used.map((project) => (
                          <Bat key={project.slug} />
                        ))}
                        <span>{copy.usedIn(used.length)}</span>
                        <span className="visually-hidden">: {skill.name}</span>
                      </summary>
                      <ul>
                        {used.map((project) => (
                          <li key={project.slug}>
                            <Link href={localePath(lang, `/projets/${project.slug}`)}>{shortName(project)}</Link>
                          </li>
                        ))}
                      </ul>
                    </details>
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
