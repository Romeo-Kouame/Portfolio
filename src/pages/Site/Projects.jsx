import React, { useMemo } from 'react';
import { Helmet } from 'react-helmet';
import { Link, useHistory, useLocation } from 'react-router-dom';
import { FiArrowRight, FiArrowUpRight, FiX } from 'react-icons/fi';

import { useSite } from '../../components/Lagune/site/SiteContext';
import { RevealText } from '../../components/Lagune/site/motion';
import { shortName } from '../../components/Lagune/site/useSiteContent';
import { ProofText, flowSteps } from '../../components/Lagune/site/parts';
import { techCategory, usesSkill } from '../../components/Lagune/site/tech';
import ProjectSignature from '../../components/Lagune/site/ProjectSignature';
import { pick, projectFigures } from '../../components/Lagune/content';

const PREVIEW_STEPS = 4;

// No screenshot yet but a flow: the card shows how the system works, the
// first steps on a line of light, instead of a decorative picture.
function FlowPreview({ project, copy, lang }) {
    const steps = flowSteps(project, lang);
    const shown = steps.slice(0, PREVIEW_STEPS);
    const more = steps.length - shown.length;
    return (
        <div className="flow-preview">
            <p className="flow-preview__title">{pick(project.flowTitle, lang) || copy.project.flow}</p>
            <ol className="flow-preview__steps">
                {shown.map((step, index) => (
                    <li key={index} style={{ '--i': index }}>
                        <span className="flow-preview__num">{String(index + 1).padStart(2, '0')}</span>
                        <span className="flow-preview__text">{step}</span>
                    </li>
                ))}
            </ol>
            {more > 0 && <p className="flow-preview__more">{copy.moreSteps(more)}</p>}
        </div>
    );
}

export function mediaKind(project, lang) {
    if (projectFigures(project).length > 0) return 'shot';
    if (flowSteps(project, lang).length > 1) return 'flow';
    return 'strip';
}

function Evidence({ project, copy, lang, className }) {
    const status = project.status && copy.statuses[project.status];
    const proof = pick(project.proof, lang);
    if (!status && !proof) return null;
    return (
        <p className={className}>
            {status}
            {status && proof ? ' · ' : ''}
            {proof && <ProofText text={proof} />}
        </p>
    );
}

// Tags take one of three intensities of the same blue, by stack family.
function Tags({ tags, skills, label }) {
    if (tags.length === 0) return null;
    return (
        <ul className="pcard__tags" aria-label={label}>
            {tags.map((tag) => (
                <li key={tag} className={`tag tag--${techCategory(tag, skills)}`}>
                    {tag}
                </li>
            ))}
        </ul>
    );
}

// A featured project as a card: its screenshot, else the flow of its case
// study, else a thin strip of its own water. The whole card opens the case.
function ProjectCard({ project, copy, lang, skills, wide }) {
    const figure = projectFigures(project)[0];
    const kind = mediaKind(project, lang);
    const tags = (Array.isArray(project.tags) ? project.tags : []).slice(0, 4);
    const name = shortName(project);

    return (
        <Link className={`pcard pcard--large${wide ? ' pcard--wide' : ''}`} to={`/projets/${project.slug}`} data-glow>
            <div className={`pcard__media pcard__media--${kind}`}>
                {kind === 'shot' && <img src={figure.url} alt="" loading="lazy" />}
                {kind === 'flow' && <FlowPreview project={project} copy={copy} lang={lang} />}
                {kind === 'strip' && <ProjectSignature seed={project.slug} />}
            </div>
            <div className="pcard__body">
                <h3 className="pcard__name" style={{ viewTransitionName: `project-${project.slug}` }}>
                    {name}
                </h3>
                {pick(project.domain, lang) && <p className="pcard__domain">{pick(project.domain, lang)}</p>}
                <Evidence project={project} copy={copy} lang={lang} className="pcard__evidence" />
                {pick(project.projectDesc, lang) && <p className="pcard__desc">{pick(project.projectDesc, lang)}</p>}
                <Tags tags={tags} skills={skills} label={copy.project.stack} />
                <span className="pcard__more">
                    {copy.readCase}
                    <FiArrowRight aria-hidden="true" />
                </span>
            </div>
        </Link>
    );
}

// The other projects as a dense list: name, domain, proof, stack, arrow.
function ProjectRow({ project, copy, lang, skills }) {
    const tags = (Array.isArray(project.tags) ? project.tags : []).slice(0, 4);
    return (
        <Link className="prow" to={`/projets/${project.slug}`} data-glow>
            <span className="prow__name" style={{ viewTransitionName: `project-${project.slug}` }}>
                {shortName(project)}
            </span>
            <span className="prow__domain">{pick(project.domain, lang)}</span>
            <span className="prow__meta">
                <Evidence project={project} copy={copy} lang={lang} className="prow__evidence" />
                <Tags tags={tags} skills={skills} label={copy.project.stack} />
            </span>
            <FiArrowUpRight className="prow__arrow" aria-hidden="true" />
        </Link>
    );
}

export default function Projects() {
    const { content, copy, lang } = useSite();
    const { projects, skills } = content;
    const page = copy.pages.projects;
    const location = useLocation();
    const history = useHistory();
    const params = new URLSearchParams(location.search);
    const tech = params.get('tech') || '';
    const domain = params.get('domaine') || '';

    // Domains shared by at least two projects become filters; a lone domain
    // would only ever show one card.
    const domains = useMemo(() => {
        const counts = new Map();
        projects.all.forEach((p) => {
            const d = pick(p.domain, lang);
            if (d) counts.set(d, (counts.get(d) || 0) + 1);
        });
        return [...counts].filter(([, n]) => n > 1).map(([d]) => d);
    }, [projects.all, lang]);

    const keep = (p) => (!tech || usesSkill(p.tags, tech)) && (!domain || pick(p.domain, lang) === domain);
    const filtering = Boolean(tech || domain);
    const featured = projects.featured.filter(keep);
    const others = projects.others.filter(keep);

    const setFilter = (key, value) => {
        const next = new URLSearchParams(location.search);
        if (value) next.set(key, value);
        else next.delete(key);
        if (key === 'domaine') next.delete('tech');
        history.replace({ pathname: location.pathname, search: next.toString() ? `?${next}` : '' });
    };

    return (
        <>
            <Helmet>
                <title>{`${page.title} — ${content.header.name}`}</title>
            </Helmet>
            <section className="page-head">
                <RevealText as="h1" className="page-head__title" text={page.title} data-calm />
                <p className="page-head__intro" data-calm>
                    {page.intro}
                </p>
                {(domains.length > 0 || tech) && (
                    <div className="filters" role="group" aria-label={copy.filters.label} data-calm>
                        <button type="button" className="chip" aria-pressed={!filtering} onClick={() => history.replace({ pathname: location.pathname })}>
                            {copy.filters.all}
                        </button>
                        {domains.map((d) => (
                            <button type="button" key={d} className="chip" aria-pressed={domain === d} onClick={() => setFilter('domaine', domain === d ? '' : d)}>
                                {d}
                            </button>
                        ))}
                        {tech && (
                            <button type="button" className="chip chip--active" aria-label={`${copy.filters.clear} : ${tech}`} onClick={() => setFilter('tech', '')}>
                                {copy.filters.tech(tech)}
                                <FiX aria-hidden="true" />
                            </button>
                        )}
                    </div>
                )}
            </section>

            {featured.length > 0 && (
                <section className="band band--flush" aria-labelledby="featured-title">
                    <h2 className="cards-title" id="featured-title" data-calm>
                        {copy.featuredProjects}
                    </h2>
                    <ul className="pcards pcards--featured" data-calm>
                        {featured.map((project, index) => {
                            // The lead project spreads across the row when it has something to show.
                            const wide = index === 0 && mediaKind(project, lang) !== 'strip';
                            return (
                                <li key={project.id} className={wide ? 'is-wide' : undefined}>
                                    <ProjectCard project={project} copy={copy} lang={lang} skills={skills} wide={wide} />
                                </li>
                            );
                        })}
                    </ul>
                </section>
            )}

            {others.length > 0 && (
                <section className="band band--flush" aria-labelledby="others-title">
                    <h2 className="cards-title" id="others-title" data-calm>
                        {copy.otherProjects}
                    </h2>
                    <ul className="prows" data-calm>
                        {others.map((project) => (
                            <li key={project.id}>
                                <ProjectRow project={project} copy={copy} lang={lang} skills={skills} />
                            </li>
                        ))}
                    </ul>
                </section>
            )}

            {filtering && featured.length + others.length === 0 && (
                <section className="band band--flush" data-calm>
                    <p className="page-head__intro">{copy.filters.empty}</p>
                </section>
            )}
        </>
    );
}
