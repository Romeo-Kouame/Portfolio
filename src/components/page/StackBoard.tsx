import { Receipt, ReceiptRule } from '@/components/receipt/Receipt';
import type { Content } from '@/lib/content';
import { getCopy } from '@/lib/copy';
import { pick } from '@/lib/i18n';
import { usesSkill } from '@/lib/tech';
import type { Lang } from '@/lib/types';
import styles from './StackBoard.module.css';

const ORDER = ['backend', 'frontend', 'database', 'devops', 'design', 'other'];

/** The stack, one receipt per area; no gauges, only how many projects use each tool. */
export function StackBoard({ lang, content }: { lang: Lang; content: Content }) {
  const copy = getCopy(lang).career;
  const groups = ORDER.map((category) => ({
    category,
    skills: content.skills.filter((skill) => (ORDER.includes(skill.category || '') ? skill.category : 'other') === category),
  })).filter((group) => group.skills.length > 0);

  return (
    <div className={styles.board}>
      {groups.map((group) => (
        <Receipt key={group.category}>
          <h3 className={styles.title}>{copy.categories[group.category] || group.category}</h3>
          <ReceiptRule />
          <ul className={styles.list}>
            {group.skills.map((skill) => {
              const used = content.projects.filter((project) => usesSkill(project.tags, skill.name)).length;
              const desc = pick(skill.description, lang);
              return (
                <li key={skill.id} className={styles.item}>
                  <span>
                    <span className={styles.name}>{skill.name}</span>
                    {desc ? <span className={styles.desc}>{desc}</span> : null}
                  </span>
                  {used > 0 ? (
                    <>
                      <span className={styles.leader} aria-hidden="true" />
                      <span className={styles.count}>{copy.usedIn(used)}</span>
                    </>
                  ) : null}
                </li>
              );
            })}
          </ul>
        </Receipt>
      ))}
    </div>
  );
}
