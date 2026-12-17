import Link from 'next/link';
import { Piece } from '@/components/brick/Model';
import { Icon } from '@/components/ui/Icon';
import { getCopy } from '@/lib/copy';
import { localePath } from '@/lib/i18n';
import { AREAS, type Part } from '@/lib/parts';
import type { Lang } from '@/lib/types';
import styles from './Inventory.module.css';

/**
 * The parts inventory: every technology as a piece, sorted by area. It is the
 * legend of the page: pointing at a piece lights the sets that use it.
 */
export function Inventory({ lang, parts, withLink = true }: { lang: Lang; parts: Part[]; withLink?: boolean }) {
  const copy = getCopy(lang);
  const groups = AREAS.map((area) => ({ area, parts: parts.filter((part) => part.area === area) })).filter((group) => group.parts.length > 0);
  if (groups.length === 0) return null;
  return (
    <section className={styles.inventory} data-field="blue" data-studs="" data-defer="" aria-labelledby="inventory-title">
      <div className="container">
        <div className={styles.head}>
          <div>
            <h2 id="inventory-title" className={styles.title}>
              {copy.build.inventoryTitle}
            </h2>
            <p className={styles.intro}>{copy.build.inventoryIntro}</p>
          </div>
          {withLink ? (
            <Link className={styles.more} href={`${localePath(lang, '/parcours')}#stack`}>
              {copy.career.stack}
              <Icon name="arrowRight" size={20} />
            </Link>
          ) : null}
        </div>
        <div className={styles.groups}>
          {groups.map((group) => (
            <section key={group.area} className={styles.group} aria-labelledby={`area-${group.area}`}>
              <h3 id={`area-${group.area}`} className={styles.area}>
                {copy.career.categories[group.area] || group.area}
              </h3>
              <ul className={styles.list}>
                {group.parts.map((part) => (
                  <li key={part.key} className={styles.part} data-part={part.key} data-used={part.count > 0}>
                    <Piece color={part.color} className={styles.piece} />
                    <span className={styles.name}>
                      {part.name}
                      {part.sets.length > 0 ? <span className={styles.sets}>{part.sets.join(' · ')}</span> : null}
                    </span>
                    {part.count > 0 ? (
                      <span className={styles.used}>
                        <span aria-hidden="true">×{part.count}</span>
                        <span className="visually-hidden">{copy.build.usedBy(part.count)}</span>
                      </span>
                    ) : (
                      <span className="visually-hidden">{copy.build.usedBy(0)}</span>
                    )}
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </div>
    </section>
  );
}
