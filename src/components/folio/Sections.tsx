import Link from 'next/link';
import type { CSSProperties, ReactNode } from 'react';
import { CopyButton } from '@/components/contact/CopyButton';
import { Clock } from '@/components/layout/Clock';
import { Icon, type IconName } from '@/components/ui/Icon';
import { PlaceLogo } from '@/components/ui/PlaceLogo';
import { CardPile } from '@/components/project/CardPile';
import { ProjectCard } from '@/components/project/ProjectCard';
import type { CardProject } from '@/lib/card';
import { formatPhone, telHref } from '@/lib/format';
import type { PlaceMark } from '@/lib/logos';
import type { Lang } from '@/lib/types';
import { QuoteSlider } from './QuoteSlider';
import styles from './Sections.module.css';

/** A section opens on its name, large, beside its icon. */
function Head({ id, icon, children }: { id: string; icon: IconName; children: ReactNode }) {
  return (
    <h2 id={id} className={styles.title}>
      <span className={styles.badge}>
        <Icon name={icon} size={22} />
      </span>
      {children}
    </h2>
  );
}

/** A sentence with the first of `words` it holds passed over with a highlighter. */
function Highlighted({ text, words }: { text: string; words: string[] }) {
  const found = words.find((word) => text.includes(word));
  if (!found) return text;
  const at = text.indexOf(found);
  return (
    <>
      {text.slice(0, at)}
      <mark className={styles.mark}>{found}</mark>
      {text.slice(at + found.length)}
    </>
  );
}

function More({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link className={styles.more} href={href}>
      {children}
      <Icon name="arrowRight" size={18} data-motion="right" />
    </Link>
  );
}

/* ---------- About ---------- */

interface AboutProps {
  title: string;
  lead: string;
  marks: string[];
  paragraphs: string[];
  rowsTitle: string;
  rows: { title: string; sub: string; when: string; mark: PlaceMark }[];
  more: { href: string; label: string };
}

export function About({ title, lead, marks, paragraphs, rowsTitle, rows, more }: AboutProps) {
  return (
    <section id="a-propos" className={styles.section} aria-labelledby="about-title" data-defer="">
      <Head id="about-title" icon="user">
        {title}
      </Head>
      <p className={styles.lead}>
        <Highlighted text={lead} words={marks} />
      </p>
      {paragraphs.length > 0 ? (
        <div className={styles.prose}>
          {paragraphs.map((text) => (
            <p key={text}>{text}</p>
          ))}
        </div>
      ) : null}
      {rows.length > 0 ? (
        <>
          <h3 className="visually-hidden">{rowsTitle}</h3>
          <ul className={styles.rows}>
            {rows.map((row) => (
              <li key={row.title + row.when} className={styles.row}>
                <div>
                  <div className={styles.logo}>
                    <PlaceLogo mark={row.mark} />
                  </div>
                  <p className={styles.rowTitle}>{row.title}</p>
                  {row.sub ? <p className={styles.rowSub}>{row.sub}</p> : null}
                </div>
                <p className={styles.rowWhen}>{row.when}</p>
              </li>
            ))}
          </ul>
        </>
      ) : null}
      <More href={more.href}>{more.label}</More>
    </section>
  );
}

/* ---------- Career ---------- */

interface CareerProps {
  title: string;
  events: { key: string; when: string; job: string; where: string; text?: string; mark: PlaceMark; current?: boolean }[];
  currentLabel: string;
  more: { href: string; label: string };
}

export function Career({ title, events, currentLabel, more }: CareerProps) {
  if (events.length === 0) return null;
  return (
    <section id="parcours" className={styles.section} aria-labelledby="career-title" data-defer="">
      <Head id="career-title" icon="path">
        {title}
      </Head>
      <ol className={styles.timeline}>
        {events.map((event) => (
          <li key={event.key} id={`exp-${event.key}`} className={styles.event} data-current={event.current ? '' : undefined}>
            <p className={styles.when}>{event.when}</p>
            <div className={styles.what}>
              <div className={styles.logo}>
                <PlaceLogo mark={event.mark} />
              </div>
              <h3 className={styles.job}>
                {event.job}
                {event.current ? <span className={styles.now}>{currentLabel}</span> : null}
              </h3>
              <p className={styles.where}>{event.where}</p>
              {event.text ? <p className={styles.eventText}>{event.text}</p> : null}
            </div>
          </li>
        ))}
      </ol>
      <More href={more.href}>{more.label}</More>
    </section>
  );
}

/* ---------- Work ---------- */

interface WorkProps {
  title: string;
  items: CardProject[];
  lang: Lang;
  all: { href: string; label: string };
}

/** The first projects, card over card, then one button to all of them. The card on the left follows on wide screens. */
export function Work({ title, items, lang, all }: WorkProps) {
  if (items.length === 0) return null;
  return (
    <section id="realisations" className={styles.section} aria-labelledby="work-title">
      <Head id="work-title" icon="squaresFour">
        {title}
      </Head>
      <div className={styles.works}>
        <CardPile home>
          {items.map((project, i) => (
            <ProjectCard key={project.slug} project={project} lang={lang} tint={i} />
          ))}
        </CardPile>
      </div>
      <p className={styles.all}>
        <Link className={styles.allLink} href={all.href}>
          {all.label}
          <Icon name="arrowRight" size={18} data-motion="right" />
        </Link>
      </p>
    </section>
  );
}

/* ---------- Method ---------- */

interface MethodProps {
  title: string;
  /** The way of working in one sentence. */
  lead: string;
  marks: string[];
  givesLabel: string;
  /** French puts a space before it, English does not. */
  colon: string;
  steps: { title: string; question: string; output: string; example?: { label: string; href: string; text: string } }[];
  more: { href: string; label: string };
}

/** Every step open, short: the question asked, what comes out of it, and what it gave on a real project. */
export function Method({ title, lead, marks, givesLabel, colon, steps, more }: MethodProps) {
  return (
    <section id="methode" className={styles.section} aria-labelledby="method-title" data-defer="">
      <Head id="method-title" icon="stack">
        {title}
      </Head>
      <p className={styles.lead}>
        <Highlighted text={lead} words={marks} />
      </p>
      <ol className={styles.steps}>
        {steps.map((step, i) => (
          <li key={step.title} className={styles.step}>
            <span className={styles.stepNumber} aria-hidden="true">
              {i + 1}
            </span>
            <h3 className={styles.stepTitle}>{step.title}</h3>
            <div className={styles.stepBody}>
              <p className={styles.stepQuestion}>{step.question}</p>
              <p className={styles.stepText}>
                <span className="visually-hidden">{givesLabel + colon}</span>
                <Icon name="arrowRight" size={16} />
                {step.output}
              </p>
              {step.example ? (
                <p className={styles.example}>
                  <Link href={step.example.href}>{step.example.label}</Link>
                  {colon + step.example.text}
                </p>
              ) : null}
            </div>
          </li>
        ))}
      </ol>
      <More href={more.href}>{more.label}</More>
    </section>
  );
}

/* ---------- Tools ---------- */

interface StackProps {
  title: string;
  lead: string;
  /** Each technology leads to the projects that use it. */
  tools: { name: string; description: string; icon?: string; used: string; share: number; href?: string }[];
  moreTitle: string;
  others: string[];
  more: { href: string; label: string };
}

export function Stack({ title, lead, tools, moreTitle, others, more }: StackProps) {
  if (tools.length === 0) return null;
  return (
    <section id="outils" className={styles.section} aria-labelledby="stack-title" data-defer="">
      <Head id="stack-title" icon="wrench">
        {title}
      </Head>
      <p className={styles.lead}>{lead}</p>
      <ul className={styles.tools}>
        {tools.map((tool) => (
          <li key={tool.name} className={styles.tool}>
            <span className={styles.toolIcon} aria-hidden="true">
              <span className={styles.toolInitial}>{tool.name.slice(0, 2)}</span>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {tool.icon ? <img src={tool.icon} alt="" width={26} height={26} loading="lazy" decoding="async" /> : null}
            </span>
            <span className={styles.toolText}>
              {tool.href ? (
                <Link className={styles.toolName} href={tool.href}>
                  {tool.name}
                </Link>
              ) : (
                <span className={styles.toolName}>{tool.name}</span>
              )}
              {tool.description ? <span className={styles.toolDesc}>{tool.description}</span> : null}
            </span>
            <span className={styles.meter}>
              <span className={styles.meterTrack} aria-hidden="true">
                <span className={styles.meterFill} style={{ '--share': tool.share } as CSSProperties} />
              </span>
              <span className={styles.meterLabel}>{tool.used}</span>
            </span>
          </li>
        ))}
      </ul>
      {others.length > 0 ? (
        <div className={styles.others}>
          <h3 className={styles.othersTitle}>{moreTitle}</h3>
          <ul className={styles.tags}>
            {others.map((name) => (
              <li key={name}>{name}</li>
            ))}
          </ul>
        </div>
      ) : null}
      <More href={more.href}>{more.label}</More>
    </section>
  );
}

/* ---------- Contact ---------- */

interface ContactProps {
  title: string;
  lead: string;
  marks: string[];
  email?: string;
  /** Dialled in one tap on a phone. */
  phone?: string;
  form: ReactNode;
  lang: Lang;
  copyLabels: { copy: string; copied: string; copyEmail: string };
  /** The time in Abidjan, said once, so a reply can be expected. */
  clock: { label: string; text: string; open: string; closed: string };
}

export function Contact({ title, lead, marks, email, phone, form, lang, copyLabels, clock }: ContactProps) {
  return (
    <section id="contact" className={styles.section} aria-labelledby="contact-title">
      <Head id="contact-title" icon="mail">
        {title}
      </Head>
      <p className={`${styles.lead} ${styles.leadBright}`}>
        <Highlighted text={lead} words={marks} />
      </p>
      <div className={styles.form}>{form}</div>
      {email ? (
        <div className={styles.mail}>
          <a href={`mailto:${email}`}>{email}</a>
          <CopyButton value={email} label={copyLabels.copy} doneLabel={copyLabels.copied} accessibleLabel={copyLabels.copyEmail} />
        </div>
      ) : null}
      {phone ? (
        <a className={styles.call} href={telHref(phone)}>
          <Icon name="phone" size={20} />
          {formatPhone(phone)}
        </a>
      ) : null}
      <Clock className={styles.clock} label={clock.label} lang={lang} say={clock} />
    </section>
  );
}

/* ---------- Testimonials ---------- */

interface QuotesProps {
  title: string;
  items: { quote: string; name: string; role: string }[];
  prev: string;
  next: string;
}

export function Quotes({ title, items, prev, next }: QuotesProps) {
  if (items.length === 0) return null;
  return (
    <section id="temoignages" className={styles.section} aria-labelledby="quotes-title" data-defer="">
      <Head id="quotes-title" icon="quotes">
        {title}
      </Head>
      <QuoteSlider items={items} prev={prev} next={next} />
    </section>
  );
}
