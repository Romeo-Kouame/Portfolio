import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { PageHead } from '@/components/page/PageHead';
import styles from '@/components/project/CaseStudy.module.css';
import { Flow } from '@/components/project/Flow';
import { Barcode, Receipt, ReceiptRule, Stamp } from '@/components/receipt/Receipt';
import { TrackedLink } from '@/components/site/TrackedLink';
import { ButtonLink } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { getContent } from '@/lib/content';
import { getCopy } from '@/lib/copy';
import {
  displayUrl,
  externalUrl,
  formatMonth,
  isoMonth,
  parseFigures,
  parseLines,
  parseStack,
  readingMinutes,
  receiptRef,
  shortName,
  subtitle,
  truncate,
} from '@/lib/format';
import { isLang, LANGS, localePath, pick, shownLang } from '@/lib/i18n';
import { canOptimize } from '@/lib/image';
import { absoluteUrl, alternates, jsonLd } from '@/lib/seo';
import type { Lang } from '@/lib/types';

// What every project page tells, in this order; the last three are extras.
const CORE = ['problem', 'solution'] as const;
const EXTRA = ['architecture', 'difficulties', 'result'] as const;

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
  const image = `/og?lang=${lang}&project=${project.slug}`;
  return {
    title,
    description,
    alternates: alternates(lang, path),
    openGraph: { type: 'article', title, description, url: localePath(lang, path), images: [{ url: image, width: 1200, height: 630 }] },
    twitter: { card: 'summary_large_image', title, description, images: [image] },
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
  const figures = parseFigures(project.figures, lang);
  const flow = parseLines(project.flow, lang);
  const stack = parseStack(project.stackWhy, lang);
  const tags = project.tags || [];
  const toPart = (key: (typeof CORE)[number] | (typeof EXTRA)[number]) => ({
    key,
    title: copy.project.sections[key],
    text: pick(project[key], lang),
    lang: shownLang(project[key], lang),
  });
  const core = CORE.map(toPart).filter((part) => part.text);
  const extra = EXTRA.map(toPart).filter((part) => part.text);
  const hasStack = stack.length > 0;
  const status = project.status ? copy.status[project.status] : '';
  const date = formatMonth(project.date, lang, copy.career.present);
  const role = pick(project.role, lang);
  const duration = pick(project.duration, lang);
  const images = (project.images || []).filter((image) => image && image.url);
  const ref = receiptRef(project);
  const listed = content.projects.filter((item) => !item.archived);
  const pool = listed.length > 1 ? listed : content.projects;
  const position = Math.max(
    0,
    pool.findIndex((item) => item.slug === project.slug),
  );
  const prev = pool[(position - 1 + pool.length) % pool.length];
  const next = pool[(position + 1) % pool.length];
  const demo = externalUrl(project.demo);
  const video = externalUrl(project.video);
  const code = externalUrl(project.code);
  const contactHref = `${localePath(lang, '/contact')}?projet=${encodeURIComponent(project.slug)}`;
  const minutes = readingMinutes([
    pick(project.projectDesc, lang),
    ...core.map((p) => p.text),
    ...extra.map((p) => p.text),
    ...stack.map((s) => s.why),
    ...flow,
  ]);
  const pageUrl = absoluteUrl(localePath(lang, `/projets/${project.slug}`));

  const toc = [
    ...core.map((part) => ({ id: part.key, title: part.title })),
    ...(hasStack ? [{ id: 'stack', title: copy.project.sections.stack }] : []),
    ...(flow.length > 0 ? [{ id: 'flow', title: pick(project.flowTitle, lang) || copy.project.flow }] : []),
    ...extra.map((part) => ({ id: part.key, title: part.title })),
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
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(schema)} />
      <div className={styles.progress} aria-hidden="true" />
      <PageHead
        crumbs={{
          label: copy.project.breadcrumb,
          items: [
            { href: localePath(lang, '/'), label: copy.project.home },
            { href: localePath(lang, '/projets'), label: copy.projects.title },
            { label: name },
          ],
        }}
        title={name}
        intro={subtitle(project) || pick(project.domain, lang)}
      >
        <p className={`mono ${styles.meta}`}>
          <span>{copy.project.readingTime(minutes)}</span>
          {duration ? (
            <span>
              {copy.project.duration} · {duration}
            </span>
          ) : null}
          {date ? <time dateTime={isoMonth(project.date)}>{date}</time> : null}
        </p>
      </PageHead>

      <div className={`container page-body ${styles.layout}`}>
        <div className={styles.body}>
          {project.projectDesc ? (
            <p className={styles.lead} lang={shownLang(project.projectDesc, lang)}>
              {pick(project.projectDesc, lang)}
            </p>
          ) : null}

          {toc.length > 1 ? (
            <nav aria-label={copy.project.toc} className={styles.toc}>
              {toc.map((item) => (
                <a key={item.id} href={`#${item.id}`}>
                  {item.title}
                </a>
              ))}
            </nav>
          ) : null}

          {core.length === 0 && !hasStack ? <p className={styles.note}>{copy.project.summaryOnly}</p> : null}

          {core.map((part) => (
            <section key={part.key} id={part.key} className={styles.part} aria-labelledby={`${part.key}-title`}>
              <h2 id={`${part.key}-title`} className={styles.partTitle}>
                {part.title}
              </h2>
              <p className={styles.text} lang={part.lang}>
                {part.text}
              </p>
            </section>
          ))}

          {hasStack ? (
            <section id="stack" className={styles.part} aria-labelledby="stack-title">
              <h2 id="stack-title" className={styles.partTitle}>
                {copy.project.sections.stack}
              </h2>
              <Receipt className={styles.text}>
                <dl className={styles.stack} lang={shownLang(project.stackWhy, lang)}>
                  {stack.map((line) => (
                    <div key={line.name} className={styles.stackLine}>
                      <dt>{line.name}</dt>
                      {line.why ? <dd>{line.why}</dd> : null}
                    </div>
                  ))}
                </dl>
              </Receipt>
            </section>
          ) : null}

          {flow.length > 0 ? (
            <section id="flow" className={styles.part} aria-labelledby="flow-title">
              <h2 id="flow-title" className={styles.partTitle}>
                {pick(project.flowTitle, lang) || copy.project.flow}
              </h2>
              <Receipt className={styles.text}>
                <Flow steps={flow} />
              </Receipt>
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

          {images.length > 0 ? (
            <section className={styles.part} aria-labelledby="gallery-title">
              <h2 id="gallery-title" className={styles.partTitle}>
                {copy.project.gallery}
              </h2>
              <div className={`${styles.gallery} ${styles.text}`}>
                {images.map((image) => (
                  <figure key={image.url} className={styles.shot}>
                    <Image
                      src={image.url}
                      alt={pick(image.alt, lang) || pick(image.caption, lang) || name}
                      width={1600}
                      height={1000}
                      sizes="(max-width: 960px) 100vw, 60vw"
                      unoptimized={!canOptimize(image.url)}
                    />
                    {image.caption ? <figcaption>{pick(image.caption, lang)}</figcaption> : null}
                  </figure>
                ))}
              </div>
            </section>
          ) : null}

          <aside className={styles.coupon} aria-labelledby="cta-title">
            <p className={`mono ${styles.couponCut}`} aria-hidden="true">
              <span>✂</span> {copy.project.coupon}
            </p>
            <Receipt>
              <h2 id="cta-title" className={styles.ctaTitle}>
                {copy.project.ctaTitle}
              </h2>
              <p className={styles.ctaText}>{copy.project.ctaText}</p>
              <ReceiptRule />
              <TrackedLink href={contactHref} event="case_study_cta" eventProps={{ project: project.slug }} variant="ink">
                {copy.project.ctaButton}
                <Icon name="arrowRight" data-motion="right" />
              </TrackedLink>
            </Receipt>
          </aside>
        </div>

        <aside className={styles.aside} aria-labelledby="facts-title">
          <Receipt>
            <h2 id="facts-title" className={styles.factsTitle}>
              {copy.project.facts} · {ref}
            </h2>
            <ReceiptRule />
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
              {tags.length > 0 ? (
                <div className={styles.fact}>
                  <dt>{copy.project.stack}</dt>
                  <dd>{tags.join(', ')}</dd>
                </div>
              ) : null}
            </dl>

            {figures.length > 0 ? (
              <>
                <ReceiptRule />
                <dl className={styles.figures} aria-label={copy.project.figures}>
                  {figures.map((figure) => (
                    <div key={figure.label} className={styles.figure}>
                      <dt>{figure.value}</dt>
                      <dd>{figure.label}</dd>
                    </div>
                  ))}
                </dl>
              </>
            ) : null}

            {demo || video || code ? (
              <>
                <ReceiptRule />
                <div className={styles.links}>
                  {demo ? (
                    <ButtonLink href={demo} variant="ink" size="small" target="_blank" rel="noopener noreferrer" block>
                      <Icon name="globe" size={16} />
                      {copy.project.watch} · {displayUrl(demo)}
                    </ButtonLink>
                  ) : null}
                  {video ? (
                    <ButtonLink href={video} variant={demo ? 'inkOutline' : 'ink'} size="small" target="_blank" rel="noopener noreferrer" block>
                      <Icon name="arrowRight" size={16} />
                      {copy.project.video}
                    </ButtonLink>
                  ) : null}
                  {code ? (
                    <ButtonLink href={code} variant="inkOutline" size="small" target="_blank" rel="noopener noreferrer" block>
                      <Icon name="code" size={16} />
                      {copy.project.code}
                    </ButtonLink>
                  ) : null}
                </div>
              </>
            ) : null}

            {status ? (
              <>
                <ReceiptRule />
                <p className={styles.fact}>
                  <span className="visually-hidden">{copy.project.status} : </span>
                  <Stamp angle={-6}>{status}</Stamp>
                </p>
              </>
            ) : null}
            <ReceiptRule />
            <Barcode value={ref} />
          </Receipt>
        </aside>
      </div>

      {pool.length > 1 ? (
        <nav className={`container page-body ${styles.pager}`} aria-label={copy.projects.title}>
          <Link className={styles.pagerLink} href={localePath(lang, `/projets/${prev.slug}`)}>
            <span className={styles.pagerLabel}>
              <Icon name="arrowLeft" size={16} />
              {copy.project.prev}
            </span>
            <span className={styles.pagerName}>{shortName(prev)}</span>
          </Link>
          <Link className={styles.pagerLink} href={localePath(lang, `/projets/${next.slug}`)}>
            <span className={styles.pagerLabel}>
              {copy.project.next}
              <Icon name="arrowRight" size={16} />
            </span>
            <span className={styles.pagerName}>{shortName(next)}</span>
          </Link>
        </nav>
      ) : null}
    </>
  );
}
