import Link from 'next/link';
import { Piece } from '@/components/brick/Model';
import type { Content } from '@/lib/content';
import { getCopy } from '@/lib/copy';
import { shortName } from '@/lib/format';
import { localePath, pick } from '@/lib/i18n';
import { AREAS, colorOf } from '@/lib/parts';
import { usesSkill } from '@/lib/tech';
import type { Lang } from '@/lib/types';
import styles from './StackBoard.module.css';

/** The stack by area, each area in its call-out. No gauges: one small piece per project of this portfolio that uses the tool. */
export function StackBoard({ lang, content }: { lang: Lang; content: Content }) {
  const copy = getCopy(lang).career;
  const areas: readonly string[] = AREAS;
  const groups = AREAS.map((category) => ({
    category,
    skills: content.skills.filter((skill) => (areas.includes(skill.category || '') ? skill.category : 'other') === category),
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
                        <span className={styles.pieces} aria-hidden="true">
                          {used.map((project) => (
                            <Piece key={project.slug} color={colorOf(skill)} w={1} d={1} className={styles.piece} />
                          ))}
                        </span>
                        <span className={styles.usedText}>{copy.usedIn(used.length)}</span>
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
