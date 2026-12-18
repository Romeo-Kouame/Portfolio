import Image from 'next/image';
import type { ReactNode } from 'react';
import { Mark } from '@/components/layout/Mark';
import { Icon } from '@/components/ui/Icon';
import { canOptimize } from '@/lib/image';
import styles from './Intro.module.css';

interface Props {
  name: string;
  role: string;
  photo?: string;
  tagline: string;
  /** Words of the tagline set in a pill: the first one green, the next one dark. */
  highlights: string[];
  badge: string;
  stats: { value: string; label: string }[];
  worked: { title: string; names: string[] };
}

/** The tagline, with its key words set in pills. */
function withPills(text: string, words: string[]): ReactNode[] {
  const found = words
    .map((word, i) => ({ word, i, at: text.toLowerCase().indexOf(word.toLowerCase()) }))
    .filter((hit) => hit.word && hit.at >= 0)
    .sort((a, b) => a.at - b.at);
  const out: ReactNode[] = [];
  let from = 0;
  for (const hit of found) {
    if (hit.at < from) continue;
    out.push(text.slice(from, hit.at));
    out.push(
      <span key={hit.at} className={hit.i === 0 ? styles.pillGreen : styles.pillDark}>
        {text.slice(hit.at, hit.at + hit.word.length)}
      </span>,
    );
    from = hit.at + hit.word.length;
  }
  out.push(text.slice(from));
  return out;
}

/** A green ribbon that draws itself in, looping under the badge. */
function Ribbon() {
  const d = 'M-20 214C110 200 236 160 352 128C468 96 600 96 646 166C690 232 650 320 552 338C458 355 404 294 444 242C486 188 606 196 740 236';
  return (
    <svg className={styles.ribbon} viewBox="0 0 720 380" aria-hidden="true" focusable="false" preserveAspectRatio="xMidYMid meet">
      <defs>
        <linearGradient id="ribbon-body" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#063d1c" />
          <stop offset="0.38" stopColor="#00b544" />
          <stop offset="0.62" stopColor="#00de51" />
          <stop offset="1" stopColor="#0a8f37" />
        </linearGradient>
        <linearGradient id="ribbon-edge" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0" />
          <stop offset="0.45" stopColor="#d9ffe6" stopOpacity="0.55" />
          <stop offset="1" stopColor="#ffffff" stopOpacity="0.1" />
        </linearGradient>
      </defs>
      <path className={styles.ribbonShade} d={d} pathLength={1} transform="translate(0 14)" />
      <path className={styles.ribbonBody} d={d} pathLength={1} stroke="url(#ribbon-body)" />
      <path className={styles.ribbonEdge} d={d} pathLength={1} stroke="url(#ribbon-edge)" transform="translate(0 -13)" />
    </svg>
  );
}

/** A disc with its words turning round the mark. */
function Badge({ text }: { text: string }) {
  const r = 64;
  const circle = `M80 ${80 - r}a${r} ${r} 0 1 1 0 ${2 * r}a${r} ${r} 0 1 1 0 ${-2 * r}`;
  return (
    <div className={styles.badge} aria-hidden="true">
      <svg className={styles.badgeText} viewBox="0 0 160 160" focusable="false">
        <path id="badge-circle" d={circle} fill="none" />
        <text>
          <textPath href="#badge-circle" textLength={Math.round(2 * Math.PI * r) - 4} lengthAdjust="spacing">
            {text.toUpperCase()}
          </textPath>
        </text>
      </svg>
      <span className={styles.badgeMark}>
        <Mark size={46} />
      </span>
    </div>
  );
}

export function Intro({ name, role, photo, tagline, highlights, badge, stats, worked }: Props) {
  return (
    <section id="accueil" className={styles.intro} aria-labelledby="intro-title">
      <div className={styles.who}>
        {photo ? <Image className={styles.avatar} src={photo} alt="" width={56} height={56} unoptimized={!canOptimize(photo)} /> : null}
        <p className={styles.whoText}>
          <span className={styles.name}>{name}</span>
          <span className={styles.role}>{role}</span>
        </p>
      </div>

      <h1 id="intro-title" className={styles.title}>
        {withPills(tagline, highlights)}
      </h1>

      <div className={styles.stage}>
        <Ribbon />
        <Badge text={badge} />
        {stats.length > 0 ? (
          <dl className={styles.stats}>
            {stats.map((stat) => (
              <div key={stat.label} className={styles.stat}>
                <dt>{stat.label}</dt>
                <dd>{stat.value}</dd>
              </div>
            ))}
          </dl>
        ) : null}
      </div>

      {worked.names.length > 0 ? (
        <div className={styles.worked}>
          <p className={styles.workedTitle}>
            <Icon name="globe" size={18} />
            {worked.title}
          </p>
          <div className={styles.marquee}>
            {[0, 1].map((copy) => (
              <ul key={copy} className={styles.track} aria-hidden={copy === 1 ? true : undefined}>
                {worked.names.map((company) => (
                  <li key={company} className={styles.company}>
                    <Icon name="briefcase" size={20} />
                    {company}
                  </li>
                ))}
              </ul>
            ))}
          </div>
        </div>
      ) : null}
    </section>
  );
}
