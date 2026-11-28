import React from 'react';
import { Helmet } from 'react-helmet';
import { Link, useParams } from 'react-router-dom';
import { FiArrowLeft, FiArrowRight, FiEdit3 } from 'react-icons/fi';

import { useSite } from '../../components/Lagune/site/SiteContext';
import { ProjectBody, ProjectProof, Wake, flowSteps } from '../../components/Lagune/site/parts';
import { RevealText } from '../../components/Lagune/site/motion';
import { shortName } from '../../components/Lagune/site/useSiteContent';
import { track } from '../../components/Lagune/site/track';
import ProjectSignature from '../../components/Lagune/site/ProjectSignature';
import { pick, projectFigures, useActiveSection, useIgnite } from '../../components/Lagune/content';

const DETAIL_KEYS = ['problem', 'architecture', 'solution', 'difficulties', 'result'];

// Sticky contents of a long case study; the part being read is lit.
function Contents({ project, copy, lang }) {
    const parts = DETAIL_KEYS.filter((key) => pick(project[key], lang));
    const ids = parts.map((key) => `etude-${key}`);
    const hasFlow = flowSteps(project, lang).length > 1;
    if (hasFlow) ids.push(`flow-${project.slug || project.id}`);
    const active = useActiveSection(ids.length ? ids : ['none']);
    if (parts.length < 3) return null;
    return (
        <nav className="toc" aria-label={copy.toc}>
            <p className="toc__title">{copy.toc}</p>
            <ol>
                {parts.map((key) => (
                    <li key={key}>
                        <a href={`#etude-${key}`} aria-current={active === `etude-${key}` ? 'true' : undefined}>
                            {copy.project[key]}
                        </a>
                    </li>
                ))}
                {hasFlow && (
                    <li>
                        <a href={`#flow-${project.slug || project.id}`} aria-current={active === `flow-${project.slug || project.id}` ? 'true' : undefined}>
                            {pick(project.flowTitle, lang) || copy.project.flow}
                        </a>
                    </li>
                )}
            </ol>
        </nav>
    );
}

// Previous / next with a glimpse of the project: its screenshot or its water.
function PagerLink({ project, label, next, dir }) {
    const figure = projectFigures(project)[0];
    return (
        <Link className={`pager__link${next ? ' pager__link--next' : ''}`} to={`/projets/${project.slug}`}>
            <span className="pager__glimpse" aria-hidden="true">
                {figure ? <img src={figure.url} alt="" loading="lazy" /> : <ProjectSignature seed={project.slug} />}
            </span>
            <span className="pager__label">
                {!next && dir}
                {label}
                {next && dir}
            </span>
            <span className="pager__name">{shortName(project)}</span>
        </Link>
    );
}

export default function ProjectDetail() {
    const { slug } = useParams();
    const { content, copy, lang } = useSite();
    const list = content.projects.all;
    const index = list.findIndex((p) => p.slug === slug);
    const project = index >= 0 ? list[index] : null;
    useIgnite([slug, lang, Boolean(project)]);

    if (!project) {
        return (
            <section className="page-head">
                <h1 className="page-head__title">{copy.pages.projects.title}</h1>
                <p className="page-head__intro">{copy.projectMissing}</p>
                <Link className="ghost-link" to="/projets">
                    <FiArrowLeft aria-hidden="true" />
                    {copy.allProjects}
                </Link>
            </section>
        );
    }

    // "Polo ESATIC — API de vente…": the name is the title, the rest its subtitle.
    const subtitle = String(project.projectName || '').split(' — ').slice(1).join(' — ');
    const prev = list[(index - 1 + list.length) % list.length];
    const next = list[(index + 1) % list.length];

    return (
        <>
            <Helmet>
                <title>{`${shortName(project)} — ${content.header.name}`}</title>
                {pick(project.projectDesc, lang) && <meta name="description" content={pick(project.projectDesc, lang)} />}
            </Helmet>

            <article className="project project--page" aria-labelledby="project-title">
                <Link className="back-link" to="/projets" data-calm>
                    <FiArrowLeft aria-hidden="true" />
                    {copy.allProjects}
                </Link>
                <header className="project__head is-lit" data-ignite data-calm>
                    <h1 id="project-title" className="project__title project__title--page" style={{ viewTransitionName: `project-${project.slug}` }}>
                        <RevealText as="span" className="project__title-text" text={shortName(project)} />
                    </h1>
                    {subtitle && <p className="project__subtitle">{subtitle}</p>}
                    <Wake />
                </header>
                <ProjectProof project={project} copy={copy} lang={lang} />
                <ProjectBody project={project} copy={copy} lang={lang} aside={<Contents project={project} copy={copy} lang={lang} />} />

                {/* The case study ends on an invitation, before the way to the next one. */}
                <aside className="case-cta" data-calm>
                    <h2 className="case-cta__title">{copy.caseCta.title}</h2>
                    <p className="case-cta__text">{copy.caseCta.text}</p>
                    <Link className="ghost-link" to={`/contact?projet=${encodeURIComponent(project.slug)}`} onClick={() => track('case_study_cta', { project: project.slug })}>
                        <FiEdit3 aria-hidden="true" />
                        {copy.caseCta.button}
                    </Link>
                </aside>
            </article>

            {list.length > 1 && (
                <nav className="pager" aria-label={copy.allProjects} data-calm>
                    <PagerLink project={prev} label={copy.prevProject} dir={<FiArrowLeft aria-hidden="true" />} />
                    <PagerLink project={next} label={copy.nextProject} dir={<FiArrowRight aria-hidden="true" />} next />
                </nav>
            )}
        </>
    );
}
