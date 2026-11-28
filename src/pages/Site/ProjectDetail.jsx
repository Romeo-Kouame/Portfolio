import React from 'react';
import { Helmet } from 'react-helmet';
import { Link, useParams } from 'react-router-dom';
import { FiArrowLeft, FiArrowRight, FiArrowUpRight, FiCode, FiEdit3 } from 'react-icons/fi';

import { useSite } from '../../components/Site/SiteContext';
import { FlowSchema, KeepWords, ProjectFacts, ProjectStory, flowSteps, posterDate } from '../../components/Site/parts';
import { externalUrl } from '../../utils/externalUrl';
import { shortName } from '../../components/Site/useSiteContent';
import { track } from '../../components/Site/track';
import Mark from '../../components/Site/Mark';
import { pick, useActiveSection } from '../../components/Site/content';

const DETAIL_KEYS = ['problem', 'architecture', 'solution', 'difficulties', 'result'];

// Contents of a long case study; the part being read is marked in red.
function Contents({ project, copy, lang }) {
    const parts = DETAIL_KEYS.filter((key) => pick(project[key], lang));
    const flowId = `flow-${project.slug || project.id}`;
    const hasFlow = flowSteps(project, lang).length > 1;
    const ids = [...parts.map((key) => `etude-${key}`), ...(hasFlow ? [flowId] : [])];
    const active = useActiveSection(ids.length ? ids : ['none']);
    if (parts.length < 3) return null;
    const entries = [...parts.map((key) => [`etude-${key}`, copy.project[key]]), ...(hasFlow ? [[flowId, pick(project.flowTitle, lang) || copy.project.flow]] : [])];
    return (
        <nav className="toc" aria-label={copy.toc}>
            <p className="label">{copy.toc}</p>
            <ol>
                {entries.map(([id, label]) => (
                    <li key={id}>
                        <a href={`#${id}`} aria-current={active === id ? 'true' : undefined}>
                            {label}
                        </a>
                    </li>
                ))}
            </ol>
        </nav>
    );
}

// The proof as poster numerals: "138" over "tests automatisés". Typed in the
// admin as one "value | label" per line; facts only.
function Figures({ project, copy, lang }) {
    const rows = pick(project.figures, lang)
        .split(/\r?\n/)
        .map((line) => line.split('|').map((part) => part.trim()))
        .filter(([value, label]) => value && label);
    if (rows.length === 0) return null;
    return (
        <section className="figures grid-row" aria-label={copy.figuresTitle}>
            {rows.map(([value, label]) => (
                <div className="cell" key={value + label}>
                    <p className="figures__value">{value}</p>
                    <p className="figures__label">{label}</p>
                </div>
            ))}
        </section>
    );
}

function Neighbour({ project, label, next }) {
    return (
        <Link className={`neighbour${next ? ' neighbour--next' : ''}`} to={`/projets/${project.slug}`}>
            <span className="label">
                {!next && <FiArrowLeft aria-hidden="true" />}
                {label}
                {next && <FiArrowRight aria-hidden="true" />}
            </span>
            <span className="neighbour__name">
                <KeepWords text={shortName(project)} />
            </span>
            <Mark project={project} className="neighbour__mark" />
        </Link>
    );
}

export default function ProjectDetail() {
    const { slug } = useParams();
    const { content, copy, lang } = useSite();
    const list = content.projects.all;
    const index = list.findIndex((p) => p.slug === slug);
    const project = index >= 0 ? list[index] : null;

    if (!project) {
        return (
            <header className="page-head grid-row">
                <div className="cell">
                    <h1 className="page-title">{copy.pages.projects.title}</h1>
                    <p className="page-intro">{copy.projectMissing}</p>
                    <Link className="arrow-link" to="/projets">
                        <FiArrowLeft aria-hidden="true" />
                        {copy.allProjects}
                    </Link>
                </div>
            </header>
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

            <article aria-labelledby="project-title">
                <header className="case-head grid-row">
                    <div className="cell">
                        <nav className="breadcrumb" aria-label={copy.breadcrumb}>
                            <ol>
                                <li>
                                    <Link to="/projets">{copy.nav.projects}</Link>
                                </li>
                                <li aria-current="page">{shortName(project)}</li>
                            </ol>
                        </nav>
                        <p className="poster__meta case-head__meta">
                            <span>{posterDate(project.date) || pick(project.domain, lang)}</span>
                            {project.status && <span>{copy.statuses[project.status]}</span>}
                        </p>
                        <h1 className="page-title case-head__title" id="project-title" style={{ viewTransitionName: `project-${project.slug}` }}>
                            {project.logoUrl && <img className="case-head__logo" src={project.logoUrl} alt="" width="72" height="72" />}
                            <KeepWords text={shortName(project)} />
                        </h1>
                        {subtitle && <p className="case-head__sub">{subtitle}</p>}
                        {(project.demo || project.code) && (
                            <div className="case-head__actions">
                                {project.demo && (
                                    <a className="btn btn--line" href={externalUrl(project.demo)} target="_blank" rel="noreferrer">
                                        {copy.liveSite}
                                        <FiArrowUpRight aria-hidden="true" />
                                    </a>
                                )}
                                {project.code && (
                                    <a className="btn btn--line" href={externalUrl(project.code)} target="_blank" rel="noreferrer">
                                        <FiCode aria-hidden="true" />
                                        {copy.project.code}
                                    </a>
                                )}
                            </div>
                        )}
                    </div>
                    <div className="cell case-head__poster">
                        <Mark project={project} className="case-head__mark" />
                    </div>
                </header>

                <Figures project={project} copy={copy} lang={lang} />

                <div className="case-body grid-row">
                    <div className="cell case-body__side">
                        <ProjectFacts project={project} copy={copy} lang={lang}>
                            <Contents project={project} copy={copy} lang={lang} />
                        </ProjectFacts>
                    </div>
                    <div className="cell case-body__main">
                        <ProjectStory project={project} copy={copy} lang={lang} />
                    </div>
                </div>

                <div className="block">
                    <FlowSchema project={project} copy={copy} lang={lang} />
                </div>

                {/* The case study ends on an invitation, before the way to the next one. */}
                <aside className="invite grid-row">
                    <div className="cell">
                        <h2 className="invite__title">{copy.caseCta.title}</h2>
                        <p className="invite__text">{copy.caseCta.text}</p>
                    </div>
                    <div className="cell invite__action">
                        <Link className="btn btn--red btn--big" to={`/contact?projet=${encodeURIComponent(project.slug)}`} onClick={() => track('case_study_cta', { project: project.slug })}>
                            <FiEdit3 aria-hidden="true" />
                            {copy.caseCta.button}
                        </Link>
                    </div>
                </aside>
            </article>

            {list.length > 1 && (
                <nav className="neighbours grid-row" aria-label={copy.allProjects}>
                    <Neighbour project={prev} label={copy.prevProject} />
                    <Neighbour project={next} label={copy.nextProject} next />
                </nav>
            )}
        </>
    );
}
