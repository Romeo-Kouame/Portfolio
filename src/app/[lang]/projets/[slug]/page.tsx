import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Fragment, type ReactNode, ViewTransition } from 'react';
import { modelFor, stagesFor } from '@/components/brick/geometry';
import { Model, Piece } from '@/components/brick/Model';
import { PageHead } from '@/components/page/PageHead';
import { PageTransition } from '@/components/page/PageTransition';
import styles from '@/components/project/CaseStudy.module.css';
import { Flow } from '@/components/project/Flow';
import { Zoomable } from '@/components/project/Zoomable';
import { CvButton } from '@/components/site/CvButton';
import { ShareButton } from '@/components/site/ShareButton';
import { TrackedLink } from '@/components/site/TrackedLink';
import { ButtonLink } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { approachSteps, beforeAfter, briefOf, keyDecision, namedPoint, points } from '@/lib/approach';
import { getContent } from '@/lib/content';
import { getCopy } from '@/lib/copy';
import { displayUrl, externalUrl, formatMonth, isoMonth, parseLines, parseStack, shortName, subtitle, truncate } from '@/lib/format';
import { whatsappWith } from '@/lib/contact';
import { coverImage, isCaseStudy, projectSummary, relatedProjects } from '@/lib/gallery';
import { colorOf } from '@/lib/parts';
import { usesSkill } from '@/lib/tech';
import { isLang, LANGS, localePath, pick, shownLang } from '@/lib/i18n';
import { blurProps, canOptimize } from '@/lib/image';
import { absoluteUrl, alternates, jsonLd } from '@/lib/seo';
import { share } from '@/lib/share';
import type { Lang, Localized } from '@/lib/types';

// Told in full on every project page, in this order.
const CORE = ['problem', 'approach', 'solution', 'result'] as const;
// For whoever wants to know how it was built, behind one button.
const EXTRA = ['constraints', 'architecture', 'difficulties', 'assumption', 'lessons'] as const;

export async function generateStaticParams() {
  const { projects } = await getContent();
  return LANGS.flatMap((lang) => projects.map((project) => ({ lang, slug: project.slug })));
}

async function findProject(slug: string) {
  const content = await getContent();
  const index = content.projects.findIndex((project) => project.slug === slug);
  return { content, index, project: index >= 0 ? content.projects[index] : undefined };
}

export async function generateMetadata({ params }: PageProps<'/[lang]/projets/[slug]'>): Promise<Metadata> {
  const { lang, slug } = await params;
  if (!isLang(lang)) return {};
  const { project } = await findProject(slug);
  if (!project) return {};
  const title = shortName(project);
  const description = truncate(pick(project.summary, lang) || pick(project.projectDesc, lang) || pick(project.domain, lang));
  const path = `/projets/${project.slug}`;
  return {
    title,
    description,
    alternates: alternates(lang, path),
    ...(await share(lang, { title, description, path, image: { project: project.slug }, type: 'article' })),
  };
}

export default async function ProjectPage({ params }: PageProps<'/[lang]/projets/[slug]'>) {
  const { lang: raw, slug } = await params;
  if (!isLang(raw)) notFound();
  const lang: Lang = raw;
  const copy = getCopy(lang);
  const { content, project } = await findProject(slug);
  if (!project) notFound();

  const name = shortName(project);
  const flow = parseLines(project.flow, lang);
  const tags = project.tags || [];
  // The set's pieces: each technology in the colour of its area.
  const pieces = tags.map((tag) => {
    const skill = content.skills.find((item) => item.name && usesSkill([tag], item.name));
    return { name: tag, color: skill ? colorOf(skill) : ('plate' as const) };
  });
  const stages = stagesFor(project.slug);
  const toPart = (key: (typeof CORE)[number] | (typeof EXTRA)[number]) => ({
    key,
    title: copy.project.sections[key],
    text: pick(project[key], lang),
    lang: shownLang(project[key], lang),
  });
  const core = CORE.map(toPart).filter((part) => part.text);
  const extra = [
    ...EXTRA.map(toPart),
    // The words of the sheet in full, when a plain version stands above.
    { key: 'detail', title: copy.project.sections.detail, text: pick(project.detail, lang), lang: shownLang(project.detail, lang) },
  ].filter((part) => part.text);
  const steps = approachSteps(project.approach, lang);
  const decision = keyDecision(project.decisions, lang);
  const change = beforeAfter(project.change, lang);
  const summary = briefOf(project, lang);
  const brief = [
    { label: copy.project.briefProblem, text: summary.problem, lang: shownLang(project.hook ?? project.problem, lang) },
    { label: copy.project.briefDecision, text: summary.decision, lang: shownLang(project.decisions, lang) },
    { label: copy.project.briefResult, text: summary.result, lang: shownLang(project.result, lang) },
  ].filter((line) => line.text);
  // Choices with their reason, a line each: what was decided, then what it was built with.
  const reasons = [
    { key: 'decisions' as const, lines: parseStack(project.decisions, lang), lang: shownLang(project.decisions, lang) },
    { key: 'stack' as const, lines: parseStack(project.stackWhy, lang), lang: shownLang(project.stackWhy, lang) },
    { key: 'timeline' as const, lines: parseStack(project.timeline, lang), lang: shownLang(project.timeline, lang) },
  ]
    // The first decision stands in the story: this list is only worth it when there are others.
    .map((part) => (part.key === 'decisions' ? { ...part, lines: part.lines.slice(1) } : part))
    .filter((part) => part.lines.length > 0);
  const snippet = (project.snippet || '').replace(/\s+$/, '');
  const status = project.status ? copy.status[project.status] : '';
  const date = formatMonth(project.date, lang, copy.career.present);
  const study = isCaseStudy(project);
  const images = (project.images || []).filter((image) => image && image.url);
  const cover = coverImage(project, lang);
  // The first screenshot is the cover; the others follow the story.
  const gallery = images.slice(1);
  const traces = (project.traces || []).filter((image) => image?.url);
  const listed = content.projects.filter((item) => !item.archived);
  const pool = listed.length > 1 ? listed : content.projects;
  const position = Math.max(
    0,
    pool.findIndex((item) => item.slug === project.slug),
  );
  const prev = pool[(position - 1 + pool.length) % pool.length];
  const next = pool[(position + 1) % pool.length];
  const related = relatedProjects(project, pool);
  const { whatsapp } = content.contact;
  const demo = externalUrl(project.demo);
  const video = externalUrl(project.video);
  const code = externalUrl(project.code);
  const contactHref = `${localePath(lang, '/contact')}?projet=${encodeURIComponent(project.slug)}`;
  const pageUrl = absoluteUrl(localePath(lang, `/projets/${project.slug}`));
  // About 220 words a minute, counted on everything the study says (deeper sections included).
  const words = [pick(project.projectDesc, lang), ...core.map((part) => part.text), ...extra.map((part) => part.text)]
    .join(' ')
    .split(/\s+/)
    .filter(Boolean).length;
  const minutes = Math.max(1, Math.round(words / 220));

  // What waits behind « Comment je l’ai construit », named on the button itself.
  const deeper = [
    ...reasons.map((part) => copy.project.sections[part.key]),
    ...(flow.length > 0 ? [pick(project.flowTitle, lang) || copy.project.flow] : []),
    ...(traces.length > 0 ? [copy.project.traces] : []),
    ...extra.map((part) => part.title),
    ...(snippet ? [copy.project.snippet] : []),
  ];

  // The same lines on every sheet, in the same order: only what is known is written.
  const known = (label: string, text: Localized | undefined) => ({
    label,
    value: pick(text, lang) as ReactNode,
    lang: shownLang(text, lang),
  });
  // What a recruiter looks for first; the rest waits behind « Voir toute la fiche » on a phone.
  const identity = [
    known(copy.project.role, project.role),
    known(copy.project.team, project.team),
    known(copy.project.duration, project.duration),
    { label: copy.project.date, lang: undefined, value: date && <time dateTime={isoMonth(project.date)}>{date}</time> },
    { label: copy.project.status, lang: undefined, value: status },
  ].filter((fact) => fact.value);
  const details = [
    known(copy.project.domain, project.sector),
    { label: copy.project.description, lang: shownLang(project.summary ?? project.projectDesc, lang), value: projectSummary(project, lang) as ReactNode },
    known(copy.projects.audience, project.audience),
    {
      label: copy.project.stack,
      lang: undefined,
      value: pieces.length > 0 && (
        <ul className={styles.pieces}>
          {pieces.map((piece) => (
            <li key={piece.name}>
              <Piece color={piece.color} className={styles.piece} />
              <Link
                className={styles.pieceLink}
                href={`${localePath(lang, '/projets')}?tech=${encodeURIComponent(piece.name.toLowerCase())}`}
                title={copy.project.piecesLink(piece.name)}
              >
                {piece.name}
              </Link>
            </li>
          ))}
        </ul>
      ),
    },
  ].filter((fact) => fact.value);
  const lines = (facts: typeof identity) =>
    facts.map((fact) => (
      <div key={fact.label} className={styles.fact} data-short={fact.label === copy.project.role || fact.label === copy.project.team ? undefined : ''}>
        <dt>{fact.label}</dt>
        <dd lang={fact.lang}>{fact.value}</dd>
      </div>
    ));

  /** A text as typed: prose, or a short list when it was written as points. */
  const told = (text: string, at: string | undefined) => {
    const { intro, items } = points(text);
    return (
      <>
        {intro ? (
          <p className={styles.text} lang={at}>
            {intro}
          </p>
        ) : null}
        {items.length > 0 ? (
          <ul className={styles.points} lang={at}>
            {items.map((item) => {
              const { name: head, text: rest } = namedPoint(item);
              return (
                <li key={item}>
                  {head ? <strong>{head}</strong> : null}
                  {head ? copy.colon : null}
                  {rest}
                </li>
              );
            })}
          </ul>
        ) : null}
      </>
    );
  };
  const strip = (list: typeof images) => (
    <div className={styles.gallery}>
      {list.map((image) => (
        <figure key={image.url} className={styles.shot}>
          <div className={styles.frame}>
            <Zoomable label={copy.project.zoom} closeLabel={copy.project.zoomClose}>
              <Image
                src={image.url}
                alt={pick(image.alt, lang) || pick(image.caption, lang) || name}
                width={1600}
                height={1000}
                sizes="(max-width: 960px) 100vw, 60vw"
                unoptimized={!canOptimize(image.url)}
                {...blurProps(image.blur)}
              />
            </Zoomable>
          </div>
          {image.caption ? <figcaption>{pick(image.caption, lang)}</figcaption> : null}
        </figure>
      ))}
    </div>
  );

  const keys = core.map((part) => part.key);
  const decisionAfter = (['approach', 'problem'] as const).find((key) => keys.includes(key)) ?? keys[0];

  // The study's own contents, for the side card: only worth it past a couple of parts.
  const contents = [
    ...core.flatMap((part) => [
      { id: part.key as string, label: part.title },
      ...(decision && part.key === decisionAfter ? [{ id: 'decision', label: copy.project.keyDecision }] : []),
    ]),
    ...(gallery.length > 0 ? [{ id: 'gallery', label: copy.project.gallery }] : []),
    ...(deeper.length > 0 ? [{ id: 'deeper', label: copy.project.deeper }] : []),
    ...(related.length > 0 ? [{ id: 'related', label: copy.project.related }] : []),
  ];

  const schema = [
    {
      '@context': 'https://schema.org',
      '@type': 'CreativeWork',
      name,
      headline: project.projectName,
      description: pick(project.projectDesc, lang),
      url: pageUrl,
      inLanguage: lang,
      dateCreated: isoMonth(project.date),
      keywords: tags.join(', ') || undefined,
      author: { '@type': 'Person', name: content.header.name },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: copy.project.home, item: absoluteUrl(localePath(lang, '/')) },
        { '@type': 'ListItem', position: 2, name: copy.projects.title, item: absoluteUrl(localePath(lang, '/projets')) },
        { '@type': 'ListItem', position: 3, name, item: pageUrl },
      ],
    },
  ];

  return (
    <PageTransition>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(schema)} />
      <div className={styles.progress} aria-hidden="true" />
      <PageHead
        title={name}
        intro={subtitle(project) || pick(project.domain, lang) || undefined}
        scene={cover ? undefined : modelFor(project.slug)}
        compact
        crumbs={{
          label: copy.project.breadcrumb,
          items: [
            { href: localePath(lang, '/'), label: copy.project.home },
            { href: localePath(lang, '/projets'), label: copy.projects.title },
            { label: name },
          ],
        }}
      >
        {study ? (
          <p className={styles.meta}>
            <span>{copy.project.reading(minutes)}</span>
          </p>
        ) : null}
      </PageHead>

      {/* On a phone the picture comes before the sheet; on a wide screen, after it. */}
      <div className={styles.top}>
        {brief.length > 1 ? (
          <section className={styles.brief} aria-label={copy.project.brief}>
            <div className="container">
              <dl>
                {brief.map((line) => (
                  <div key={line.label}>
                    <dt>{line.label}</dt>
                    <dd lang={line.lang}>{line.text}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </section>
        ) : null}

        {cover ? (
          <div className={styles.opening} data-field="paper">
            <div className={styles.cover}>
              <ViewTransition name={`project-${project.slug}`} share="project" default="none">
                <Image
                  src={cover.url}
                  alt={cover.alt || name}
                  width={1440}
                  height={1000}
                  sizes="100vw"
                  priority
                  className={styles.coverImage}
                  unoptimized={!canOptimize(cover.url)}
                  {...blurProps(cover.blur)}
                />
              </ViewTransition>
            </div>
          </div>
        ) : null}

        <section className={styles.identity} data-field="paper" aria-labelledby="facts-title">
          <div className={`container ${styles.identityInner}`}>
            <h2 id="facts-title" className={styles.factsTitle}>
              {copy.project.facts}
            </h2>
            <dl className={styles.facts}>{lines(identity)}</dl>
            {details.length > 0 ? (
              <details className={styles.allFacts}>
                <summary>
                  {copy.project.allFacts}
                  <Icon name="plus" size={18} />
                </summary>
                <dl className={styles.facts}>{lines(details)}</dl>
              </details>
            ) : null}
            <div className={styles.links}>
              {demo ? (
                <ButtonLink href={demo} variant="primary" target="_blank" rel="noopener noreferrer" title={displayUrl(demo)}>
                  {copy.project.watch}
                  <Icon name="arrowUpRight" size={18} />
                </ButtonLink>
              ) : null}
              {video ? (
                <ButtonLink href={video} variant={demo ? 'outline' : 'primary'} target="_blank" rel="noopener noreferrer">
                  {copy.project.video}
                  <Icon name="arrowUpRight" size={18} />
                </ButtonLink>
              ) : null}
              {code ? (
                <ButtonLink href={code} variant="outline" target="_blank" rel="noopener noreferrer">
                  <Icon name="code" size={18} />
                  {copy.project.code}
                </ButtonLink>
              ) : null}
              {!code && pick(project.codeNote, lang) ? (
                <p className={styles.codeNote}>
                  <strong>{copy.project.codePrivate}</strong>
                  {pick(project.codeNote, lang)}
                </p>
              ) : null}
              <ShareButton title={name} slug={project.slug} label={copy.share} doneLabel={copy.shared} />
            </div>
          </div>
        </section>
      </div>

      <div className={styles.story} data-field="paper">
        <div className={`container ${styles.layout}`} data-contents={contents.length > 2 ? '' : undefined}>
          <div className={styles.body}>
            {!study && core.length === 0 ? <p className={styles.note}>{copy.project.summaryOnly}</p> : null}

            {core.map((part, i) => (
              <Fragment key={part.key}>
                <section id={part.key} className={`${styles.part} ${styles.step}`} aria-labelledby={`${part.key}-title`}>
                  <div className={styles.stepHead} aria-hidden="true">
                    <span className={styles.numeral}>{i + 1}</span>
                    <div className={styles.stepFrame}>
                      <Model bricks={stages[i] || stages[2]} unit={14} lift={1.8} play="scroll" />
                    </div>
                  </div>
                  <h2 id={`${part.key}-title`} className={styles.partTitle}>
                    {part.title}
                  </h2>
                  <div className={styles.told}>
                    {part.key === 'approach' && steps.some((step) => step.name) ? (
                      <dl className={styles.approach} lang={part.lang}>
                        {steps.map((step) => (
                          <div key={step.text}>
                            {step.name ? <dt>{step.name}</dt> : null}
                            <dd>{step.text}</dd>
                          </div>
                        ))}
                      </dl>
                    ) : (
                      told(part.text, part.lang)
                    )}
                    {part.key === 'result' && change ? (
                      <dl className={styles.change} lang={shownLang(project.change, lang)}>
                        <div>
                          <dt>{copy.project.before}</dt>
                          <dd>{change.before}</dd>
                        </div>
                        <div>
                          <dt>{copy.project.after}</dt>
                          <dd>{change.after}</dd>
                        </div>
                      </dl>
                    ) : null}
                  </div>
                </section>
                {/* What was decided stands between how it was tackled and what was built. */}
                {decision && part.key === decisionAfter ? (
                  <section id="decision" className={`${styles.part} ${styles.decision}`} aria-labelledby="decision-title">
                    <h2 id="decision-title" className={styles.partTitle}>
                      {copy.project.keyDecision}
                    </h2>
                    <dl lang={shownLang(project.decisions, lang)}>
                      <div className={styles.chosen}>
                        <dt>{copy.project.chosen}</dt>
                        <dd>{decision.chosen}</dd>
                      </div>
                      {decision.rejected ? (
                        <div>
                          <dt>{copy.project.rejected}</dt>
                          <dd>{decision.rejected}</dd>
                        </div>
                      ) : null}
                      {decision.why ? (
                        <div>
                          <dt>{copy.project.why}</dt>
                          <dd>{decision.why}</dd>
                        </div>
                      ) : null}
                    </dl>
                  </section>
                ) : null}
              </Fragment>
            ))}

            {gallery.length > 0 ? (
              <section id="gallery" className={styles.part} aria-labelledby="gallery-title">
                <h2 id="gallery-title" className={styles.partTitle}>
                  {copy.project.gallery}
                </h2>
                {strip(gallery)}
              </section>
            ) : null}

            {deeper.length > 0 ? (
              <details id="deeper" className={styles.deeper}>
                <summary className={styles.deeperSummary}>
                  <span className={styles.deeperText}>
                    <span className={styles.deeperTitle}>{copy.project.deeper}</span>
                    <span className={styles.deeperTopics}>{deeper.join(' · ')}</span>
                  </span>
                  <span className={styles.deeperIcon} aria-hidden="true" />
                </summary>
                <div className={styles.deeperBody}>
                  {reasons.map((part) => (
                    <section key={part.key} id={part.key} className={styles.part} aria-labelledby={`${part.key}-title`}>
                      <h2 id={`${part.key}-title`} className={styles.partTitle}>
                        {copy.project.sections[part.key]}
                      </h2>
                      <dl className={styles.stack} lang={part.lang}>
                        {part.lines.map((line) => (
                          <div key={line.name} className={styles.stackLine}>
                            <dt>{line.name}</dt>
                            {line.why ? <dd>{line.why}</dd> : null}
                          </div>
                        ))}
                      </dl>
                    </section>
                  ))}

                  {flow.length > 0 ? (
                    <section id="flow" className={styles.part} aria-labelledby="flow-title">
                      <h2 id="flow-title" className={styles.partTitle}>
                        {pick(project.flowTitle, lang) || copy.project.flow}
                      </h2>
                      <Flow steps={flow} />
                    </section>
                  ) : null}

                  {extra.map((part) => (
                    <section key={part.key} id={part.key} className={styles.part} aria-labelledby={`${part.key}-title`}>
                      <h2 id={`${part.key}-title`} className={styles.partTitle}>
                        {part.title}
                      </h2>
                      {told(part.text, part.lang)}
                    </section>
                  ))}

                  {traces.length > 0 ? (
                    <section id="traces" className={styles.part} aria-labelledby="traces-title">
                      <h2 id="traces-title" className={styles.partTitle}>
                        {copy.project.traces}
                      </h2>
                      {strip(traces)}
                    </section>
                  ) : null}

                  {snippet ? (
                    <section className={styles.part} aria-labelledby="snippet-title">
                      <h2 id="snippet-title" className={styles.partTitle}>
                        {copy.project.snippet}
                      </h2>
                      {/* Scrolls sideways on its own, so it must be reachable by keyboard. */}
                      <pre className={styles.snippet} tabIndex={0} role="region" aria-labelledby="snippet-title">
                        <code>{snippet}</code>
                      </pre>
                      {pick(project.snippetNote, lang) ? <p className={styles.text}>{pick(project.snippetNote, lang)}</p> : null}
                    </section>
                  ) : null}
                </div>
              </details>
            ) : null}

            {related.length > 0 ? (
              <section id="related" className={styles.part} aria-labelledby="related-title">
                <h2 id="related-title" className={styles.partTitle}>
                  {copy.project.related}
                </h2>
                <div className={styles.related}>
                  {related.map((item) => (
                    <Link key={item.slug} href={localePath(lang, `/projets/${item.slug}`)}>
                      <strong>{shortName(item)}</strong>
                      <span>{pick(item.sector, lang) || pick(item.domain, lang)}</span>
                    </Link>
                  ))}
                </div>
              </section>
            ) : null}
          </div>

          {contents.length > 2 ? (
            <nav className={`${styles.aside} ${styles.contents}`} aria-labelledby="contents-title">
              <h2 id="contents-title" className={styles.factsTitle}>
                {copy.project.contents}
              </h2>
              <ol>
                {contents.map((item) => (
                  <li key={item.id}>
                    <a href={`#${item.id}`}>{item.label}</a>
                  </li>
                ))}
              </ol>
            </nav>
          ) : null}
        </div>
      </div>

      <section className={styles.cta} data-field="yellow" data-studs="" aria-labelledby="cta-title">
        <div className={`container ${styles.ctaInner}`}>
          <div>
            <h2 id="cta-title" className={styles.ctaTitle}>
              {copy.project.ctaTitle}
            </h2>
            <p className={styles.ctaText}>{copy.project.ctaText}</p>
          </div>
          <div className={styles.ctaActions}>
            <TrackedLink href={contactHref} event="case_study_cta" eventProps={{ project: project.slug }} variant="primary">
              {copy.project.ctaButton}
              <Icon name="arrowRight" data-motion="right" />
            </TrackedLink>
            {whatsapp ? (
              <TrackedLink
                href={whatsappWith(whatsapp, copy.project.whatsappText(name))}
                event="whatsapp"
                eventProps={{ project: project.slug }}
                variant="outline"
                target="_blank"
                rel="noopener noreferrer"
              >
                <Icon name="whatsapp" size={18} />
                {copy.project.whatsapp}
              </TrackedLink>
            ) : null}
            <CvButton lang={lang} content={content} from="case-study" variant="outline" />
          </div>
        </div>
      </section>

      {pool.length > 1 ? (
        <nav className={styles.pager} data-field="sky" aria-label={copy.projects.title}>
          <div className={`container ${styles.pagerInner}`}>
            <Link className={styles.next} href={localePath(lang, `/projets/${next.slug}`)}>
              <span className={styles.pagerLabel}>{copy.project.next}</span>
              <span className={styles.nextName}>
                {shortName(next)}
                <Icon name="arrowRight" size={64} />
              </span>
            </Link>
            <Link className={styles.prev} href={localePath(lang, `/projets/${prev.slug}`)}>
              <Icon name="arrowLeft" size={18} />
              <span>
                {copy.project.prev}
                {copy.colon}
                {shortName(prev)}
              </span>
            </Link>
          </div>
        </nav>
      ) : null}
    </PageTransition>
  );
}
