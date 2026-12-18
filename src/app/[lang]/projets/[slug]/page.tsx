import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ViewTransition } from 'react';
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
import { getContent } from '@/lib/content';
import { getCopy } from '@/lib/copy';
import { displayUrl, externalUrl, formatMonth, isoMonth, parseLines, parseStack, shortName, subtitle, truncate } from '@/lib/format';
import { whatsappWith } from '@/lib/contact';
import { coverImage, relatedProjects } from '@/lib/gallery';
import { colorOf } from '@/lib/parts';
import { usesSkill } from '@/lib/tech';
import { isLang, LANGS, localePath, pick, shownLang } from '@/lib/i18n';
import { blurProps, canOptimize } from '@/lib/image';
import { absoluteUrl, alternates, jsonLd } from '@/lib/seo';
import { share } from '@/lib/share';
import type { Lang } from '@/lib/types';

// Told in full on every project page, in this order.
const CORE = ['problem', 'solution', 'result'] as const;
// For whoever wants to know how it was built, behind one button.
const EXTRA = ['architecture', 'difficulties', 'lessons'] as const;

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
  const stack = parseStack(project.stackWhy, lang);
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
  const extra = EXTRA.map(toPart).filter((part) => part.text);
  const hasStack = stack.length > 0;
  const snippet = (project.snippet || '').replace(/\s+$/, '');
  const status = project.status ? copy.status[project.status] : '';
  const date = formatMonth(project.date, lang, copy.career.present);
  const role = pick(project.role, lang);
  const duration = pick(project.duration, lang);
  const images = (project.images || []).filter((image) => image && image.url);
  const cover = coverImage(project, lang);
  // The first screenshot is the cover; the others follow the story.
  const gallery = images.slice(1);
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
    ...(hasStack ? [copy.project.sections.stack] : []),
    ...(flow.length > 0 ? [pick(project.flowTitle, lang) || copy.project.flow] : []),
    ...extra.map((part) => part.title),
    ...(snippet ? [copy.project.snippet] : []),
  ];

  // The study's own contents, for the side card: only worth it past a couple of parts.
  const contents = [
    ...core.map((part) => ({ id: part.key, label: part.title })),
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
        intro={subtitle(project) || pick(project.domain, lang)}
        scene={cover ? undefined : modelFor(project.slug)}
        crumbs={{
          label: copy.project.breadcrumb,
          items: [
            { href: localePath(lang, '/'), label: copy.project.home },
            { href: localePath(lang, '/projets'), label: copy.projects.title },
            { label: name },
          ],
        }}
      >
        <p className={styles.meta}>
          {duration ? (
            <span>
              {copy.project.duration} · {duration}
            </span>
          ) : null}
          {date ? <time dateTime={isoMonth(project.date)}>{date}</time> : null}
          {status ? <span>{status}</span> : null}
          <span>{copy.project.reading(minutes)}</span>
        </p>
      </PageHead>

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

      <div className={styles.story} data-field="paper">
        <div className={`container ${styles.layout}`}>
          <div className={styles.body}>
            {project.projectDesc ? (
              <p className={styles.lead} lang={shownLang(project.projectDesc, lang)}>
                {pick(project.projectDesc, lang)}
              </p>
            ) : null}

            {core.length === 0 && !hasStack ? <p className={styles.note}>{copy.project.summaryOnly}</p> : null}

            {core.map((part, i) => (
              <section key={part.key} id={part.key} className={`${styles.part} ${styles.step}`} aria-labelledby={`${part.key}-title`}>
                <div className={styles.stepHead} aria-hidden="true">
                  <span className={styles.numeral}>{i + 1}</span>
                  <div className={styles.stepFrame}>
                    <Model bricks={stages[i] || stages[2]} unit={14} lift={1.8} play="scroll" />
                  </div>
                </div>
                <h2 id={`${part.key}-title`} className={styles.partTitle}>
                  {part.title}
                </h2>
                <p className={styles.text} lang={part.lang}>
                  {part.text}
                </p>
              </section>
            ))}

            {gallery.length > 0 ? (
              <section id="gallery" className={styles.part} aria-labelledby="gallery-title">
                <h2 id="gallery-title" className={styles.partTitle}>
                  {copy.project.gallery}
                </h2>
                <div className={styles.gallery}>
                  {gallery.map((image) => (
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
                  {hasStack ? (
                    <section id="stack" className={styles.part} aria-labelledby="stack-title">
                      <h2 id="stack-title" className={styles.partTitle}>
                        {copy.project.sections.stack}
                      </h2>
                      <dl className={styles.stack} lang={shownLang(project.stackWhy, lang)}>
                        {stack.map((line) => (
                          <div key={line.name} className={styles.stackLine}>
                            <dt>{line.name}</dt>
                            {line.why ? <dd>{line.why}</dd> : null}
                          </div>
                        ))}
                      </dl>
                    </section>
                  ) : null}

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
                      <p className={styles.text} lang={part.lang}>
                        {part.text}
                      </p>
                    </section>
                  ))}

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

          <aside className={styles.aside} aria-labelledby="facts-title">
            {contents.length > 2 ? (
              <nav className={styles.contents} aria-labelledby="contents-title">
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
            <h2 id="facts-title" className={styles.factsTitle}>
              {copy.project.facts}
            </h2>
            <dl className={styles.facts}>
              {date ? (
                <div className={styles.fact}>
                  <dt>{copy.project.date}</dt>
                  <dd>
                    <time dateTime={isoMonth(project.date)}>{date}</time>
                  </dd>
                </div>
              ) : null}
              {duration ? (
                <div className={styles.fact}>
                  <dt>{copy.project.duration}</dt>
                  <dd>{duration}</dd>
                </div>
              ) : null}
              {project.domain ? (
                <div className={styles.fact}>
                  <dt>{copy.project.domain}</dt>
                  <dd>{pick(project.domain, lang)}</dd>
                </div>
              ) : null}
              {project.audience ? (
                <div className={styles.fact}>
                  <dt>{copy.projects.audience}</dt>
                  <dd lang={shownLang(project.audience, lang)}>{pick(project.audience, lang)}</dd>
                </div>
              ) : null}
              {role ? (
                <div className={styles.fact}>
                  <dt>{copy.project.role}</dt>
                  <dd lang={shownLang(project.role, lang)}>{role}</dd>
                </div>
              ) : null}
            </dl>

            {pieces.length > 0 ? (
              <>
                <h3 className={styles.factsTitle}>{copy.build.parts}</h3>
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
              </>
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
          </aside>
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
