import type { ReactNode } from 'react';
import { Mark } from '@/components/layout/Mark';
import { Icon } from '@/components/ui/Icon';
import styles from './Intro.module.css';

interface Props {
  tagline: string;
  /** Words of the tagline set in a pill: the first one green, the next one dark. */
  highlights: string[];
  /** Proof under the tagline: the job held now, and the project that shows it best. */
  proof?: { now?: string; lead?: { label: string; href: string } };
  badge: string;
  /** Where the badge leads (the contact section), and what it says there. */
  badgeLink: { href: string; label: string };
  stats: { value: string; label: string; href: string }[];
  worked: { title: string; items: { name: string; href: string }[] };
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
function Badge({ text, link }: { text: string; link: { href: string; label: string } }) {
  const r = 64;
  const circle = `M80 ${80 - r}a${r} ${r} 0 1 1 0 ${2 * r}a${r} ${r} 0 1 1 0 ${-2 * r}`;
  // The turning words are drawn, not read: the link says them once, then where it leads.
  const spoken = `${text.replace(/\s*·\s*$/, '').replace(/\s*·\s*/g, ', ')} – ${link.label}`;
  return (
    <a className={styles.badge} href={link.href} aria-label={spoken}>
      <svg className={styles.badgeText} viewBox="0 0 160 160" focusable="false" aria-hidden="true">
        <path id="badge-circle" d={circle} fill="none" />
        <text>
          <textPath href="#badge-circle" textLength={Math.round(2 * Math.PI * r) - 4} lengthAdjust="spacing">
            {text.toUpperCase()}
          </textPath>
        </text>
      </svg>
      <span className={styles.badgeMark} aria-hidden="true">
        <Mark size={46} />
      </span>
    </a>
  );
}

export function Intro({ tagline, highlights, proof, badge, badgeLink, stats, worked }: Props) {
  return (
    <section id="accueil" className={styles.intro} aria-labelledby="intro-title">
      <h1 id="intro-title" className={styles.title}>
        {withPills(tagline, highlights)}
      </h1>

      {proof?.now || proof?.lead ? (
        <p className={styles.proof}>
          {proof.now ? <span className={styles.now}>{proof.now}</span> : null}
          {proof.lead ? (
            <a className={styles.lead} href={proof.lead.href}>
              {proof.lead.label}
              <Icon name="arrowRight" size={16} />
            </a>
          ) : null}
        </p>
      ) : null}

      <div className={styles.stage}>
        <Ribbon />
        <Badge text={badge} link={badgeLink} />
      </div>

      {stats.length > 0 ? (
        <ul className={styles.stats}>
          {stats.map((stat) => (
            <li key={stat.label}>
              <a className={styles.stat} href={stat.href}>
                <span className={styles.statValue}>{stat.value}</span>
                <span className={styles.statLabel}>{stat.label}</span>
              </a>
            </li>
          ))}
        </ul>
      ) : null}

      {worked.items.length > 0 ? (
        <div className={styles.worked}>
          <p className={styles.workedTitle}>
            <Icon name="globe" size={18} />
            {worked.title}
          </p>
          <div className={styles.marquee}>
            {[0, 1].map((copy) => (
              <ul key={copy} className={styles.track} aria-hidden={copy === 1 ? true : undefined}>
                {worked.items.map((company) => (
                  <li key={company.name}>
                    <a className={styles.company} href={company.href} tabIndex={copy === 1 ? -1 : undefined}>
                      <Icon name="briefcase" size={20} />
                      {company.name}
                    </a>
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
