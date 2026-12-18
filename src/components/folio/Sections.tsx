import Image from 'next/image';
import Link from 'next/link';
import type { CSSProperties, ReactNode } from 'react';
import { CopyButton } from '@/components/contact/CopyButton';
import { Clock } from '@/components/layout/Clock';
import { Icon, type IconName } from '@/components/ui/Icon';
import { formatPhone, telHref } from '@/lib/format';
import type { Lang } from '@/lib/types';
import { blurProps, canOptimize } from '@/lib/image';
import { QuoteSlider } from './QuoteSlider';
import type { WorkItem } from './work';
import styles from './Sections.module.css';

/** A section opens on its name, set in a small pill with its icon. */
function Head({ id, icon, children }: { id: string; icon: IconName; children: ReactNode }) {
  return (
    <h2 id={id} className={styles.pill}>
      <Icon name={icon} size={16} />
      {children}
    </h2>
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
  paragraphs: string[];
  rowsTitle: string;
  rows: { title: string; sub: string; when: string }[];
  more: { href: string; label: string };
}

export function About({ title, lead, paragraphs, rowsTitle, rows, more }: AboutProps) {
  return (
    <section id="a-propos" className={styles.section} aria-labelledby="about-title" data-defer="">
      <Head id="about-title" icon="user">
        {title}
      </Head>
      <p className={styles.lead}>{lead}</p>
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
  events: { key: string; when: string; job: string; where: string; text?: string; initials: string; current?: boolean }[];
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
              <span className={styles.logo} aria-hidden="true">
                {event.initials}
              </span>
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
  items: WorkItem[];
  openLabel: string;
  all: { href: string; label: string };
}

export function Work({ title, items, openLabel, all }: WorkProps) {
  if (items.length === 0) return null;
  const total = items.length;
  return (
    <section id="realisations" className={styles.section} aria-labelledby="work-title">
      <Head id="work-title" icon="squaresFour">
        {title}
      </Head>
      <div className={styles.works} data-work-list="">
        {items.map((item, i) => (
          <article
            key={item.slug}
            className={styles.work}
            data-work={i}
            aria-labelledby={`work-${item.slug}`}
            // The tiny blurred copy of the screenshot lights the frame in its own colours on hover.
            style={item.image.blur ? ({ '--glow': `url("${item.image.blur}")` } as CSSProperties) : undefined}
          >
            <Link className={styles.shot} href={item.href} aria-labelledby={`work-${item.slug}`} data-tilt="">
              <Image
                className={styles.shotImage}
                src={item.image.url}
                alt={item.image.alt}
                fill
                sizes="(min-width: 64rem) 46rem, (min-width: 48rem) 50vw, 100vw"
                unoptimized={!canOptimize(item.image.url)}
                {...blurProps(item.image.blur)}
              />
              <span className={styles.shotGo} aria-hidden="true">
                <Icon name="arrowUpRight" size={22} />
              </span>
            </Link>
            <div className={styles.info}>
              <h3 id={`work-${item.slug}`} className={styles.infoName}>
                {item.name}
              </h3>
              <p className={styles.infoSummary}>{item.summary}</p>
              {item.facts.length > 0 ? (
                <dl className={styles.infoFacts}>
                  {item.facts.map((fact) => (
                    <div key={fact.label}>
                      <dt>{fact.label}</dt>
                      <dd>{fact.value}</dd>
                    </div>
                  ))}
                </dl>
              ) : null}
              {item.tags.length > 0 ? (
                <ul className={styles.tags}>
                  {item.tags.map((tag) => (
                    <li key={tag}>{tag}</li>
                  ))}
                </ul>
              ) : null}
              <div className={styles.infoFoot}>
                <Link className={styles.open} href={item.href}>
                  <span className={styles.openIcon} aria-hidden="true">
                    <Icon name="arrowUpRight" size={18} />
                  </span>
                  {openLabel}
                  <span className="visually-hidden"> : {item.name}</span>
                </Link>
                <p className={styles.count} aria-hidden="true">
                  <span>{String(i + 1).padStart(2, '0')}</span> / {String(total).padStart(2, '0')}
                </p>
              </div>
            </div>
          </article>
        ))}
      </div>
      <More href={all.href}>{all.label}</More>
    </section>
  );
}

/* ---------- Method ---------- */

interface MethodProps {
  title: string;
  steps: { title: string; text: string }[];
  example?: { label: string; href: string; image?: { url: string; blur?: string }; lines: string[] };
}

export function Method({ title, steps, example }: MethodProps) {
  return (
    <section id="methode" className={styles.section} aria-labelledby="method-title" data-defer="">
      <Head id="method-title" icon="stack">
        {title}
      </Head>
      <div className={styles.steps}>
        {steps.map((step, i) => {
          const line = example?.lines[i];
          return (
            <details key={step.title} className={styles.step} name="methode" open={i === 0}>
              <summary className={styles.stepHead}>
                <h3 className={styles.stepTitle}>{step.title}</h3>
                <span className={styles.toggle} aria-hidden="true">
                  <Icon name="plus" size={20} className={styles.plus} />
                  <Icon name="minus" size={20} className={styles.minus} />
                </span>
              </summary>
              <div className={styles.stepBody}>
                <p className={styles.stepText}>{step.text}</p>
                {example && line ? (
                  <Link className={styles.example} href={example.href}>
                    {example.image ? (
                      <Image
                        className={styles.exampleImage}
                        src={example.image.url}
                        alt=""
                        width={112}
                        height={80}
                        unoptimized={!canOptimize(example.image.url)}
                        {...blurProps(example.image.blur)}
                      />
                    ) : null}
                    <span className={styles.exampleText}>
                      <span className={styles.exampleLabel}>{example.label}</span>
                      {line}
                    </span>
                  </Link>
                ) : null}
              </div>
            </details>
          );
        })}
      </div>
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
  email?: string;
  /** Dialled in one tap on a phone. */
  phone?: string;
  form: ReactNode;
  lang: Lang;
  copyLabels: { copy: string; copied: string; copyEmail: string };
  /** The time in Abidjan, said once, so a reply can be expected. */
  clock: { label: string; text: string; open: string; closed: string };
}

export function Contact({ title, lead, email, phone, form, lang, copyLabels, clock }: ContactProps) {
  return (
    <section id="contact" className={styles.section} aria-labelledby="contact-title">
      <Head id="contact-title" icon="mail">
        {title}
      </Head>
      <p className={`${styles.lead} ${styles.leadBright}`}>{lead}</p>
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
