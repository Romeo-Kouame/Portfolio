import React, { useMemo } from 'react';
import { Helmet } from 'react-helmet';
import { Link, useHistory, useLocation } from 'react-router-dom';
import { FiArrowRight, FiX } from 'react-icons/fi';

import { useSite } from '../../components/Site/SiteContext';
import { shortName } from '../../components/Site/useSiteContent';
import { KeepWords, ProofText, posterDate } from '../../components/Site/parts';
import { usesSkill } from '../../components/Site/tech';
import Mark from '../../components/Site/Mark';
import { pick, projectFigures } from '../../components/Site/content';
import { withTransition } from '../../components/Site/transition';

function Evidence({ project, copy, lang, className = 'evidence' }) {
    const status = project.status && copy.statuses[project.status];
    const proof = pick(project.proof, lang);
    if (!status && !proof) return null;
    return (
        <p className={className}>
            {status && <span className={project.status === 'delivered' ? 'is-delivered' : undefined}>{status}</span>}
            {proof && (
                <span>
                    <ProofText text={proof} />
                </span>
            )}
        </p>
    );
}

// A featured project as one poster of the series: same format for all, its
// own geometry (or its screenshot when the admin has one).
function Poster({ project, copy, lang, lead }) {
    const figure = projectFigures(project)[0];
    return (
        <Link className={`poster poster--card${lead ? ' poster--lead' : ''}`} to={`/projets/${project.slug}`}>
            {(project.date || project.status) && (
                <p className="poster__meta">
                    {project.date && <span>{posterDate(project.date)}</span>}
                    {project.status && <span>{copy.statuses[project.status]}</span>}
                </p>
            )}
            {/* The whole card is the link: the corner arrow says so before the hover does. */}
            <FiArrowRight className="poster__corner" aria-hidden="true" />
            <h3 className="poster__title" style={{ viewTransitionName: `project-${project.slug}` }}>
                {project.logoUrl && <img className="poster__logo" src={project.logoUrl} alt="" width="48" height="48" />}
                <KeepWords text={shortName(project)} />
            </h3>
            {figure ? <img className="poster__shot" src={figure.url} alt="" loading="lazy" /> : <Mark project={project} className="poster__mark" />}
            <p className="poster__sub">{pick(project.domain, lang)}</p>
            {/* The large poster has room to say what the project is. */}
            {lead && pick(project.projectDesc, lang) && <p className="poster__desc">{pick(project.projectDesc, lang)}</p>}
            <Evidence project={project} copy={copy} lang={lang} />
            <span className="arrow-link">
                {copy.readCase}
                <FiArrowRight aria-hidden="true" />
            </span>
        </Link>
    );
}

// The other projects as a ruled register: name, domain, stack, small poster.
function Row({ project, copy, lang }) {
    const tags = (Array.isArray(project.tags) ? project.tags : []).slice(0, 4);
    return (
        <Link className="register__row" to={`/projets/${project.slug}`}>
            <span className="register__name" style={{ viewTransitionName: `project-${project.slug}` }}>
                <KeepWords text={shortName(project)} />
            </span>
            <span className="register__domain">{pick(project.domain, lang)}</span>
            <span className="register__stack">{tags.join(' · ')}</span>
            <Evidence project={project} copy={copy} lang={lang} className="register__evidence" />
            <Mark project={project} className="register__mark" />
            <FiArrowRight className="register__arrow" aria-hidden="true" />
        </Link>
    );
}

export default function Projects() {
    const { content, copy, lang } = useSite();
    const { projects } = content;
    const page = copy.pages.projects;
    const location = useLocation();
    const history = useHistory();
    const params = new URLSearchParams(location.search);
    const tech = params.get('tech') || '';
    const domain = params.get('domaine') || '';

    // Domains shared by at least two projects become filters; a lone domain
    // would only ever show one project.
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
        // The series re-sorts in place: each poster glides to its new cell.
        withTransition('filter', () => history.replace({ pathname: location.pathname, search: next.toString() ? `?${next}` : '' }));
    };
    const clearFilters = () => withTransition('filter', () => history.replace({ pathname: location.pathname }));

    return (
        <>
            <Helmet>
                <title>{`${page.title} — ${content.header.name}`}</title>
            </Helmet>
            <header className="page-head grid-row">
                <div className="cell">
                    <h1 className="page-title">{page.title}</h1>
                </div>
                <div className="cell page-head__aside">
                    <p className="page-intro">{page.intro}</p>
                    {(domains.length > 0 || tech) && (
                        <div className="filters" role="group" aria-label={copy.filters.label}>
                            <button type="button" className="filter" aria-pressed={!filtering} onClick={clearFilters}>
                                {copy.filters.all}
                            </button>
                            {domains.map((d) => (
                                <button type="button" key={d} className="filter" aria-pressed={domain === d} onClick={() => setFilter('domaine', domain === d ? '' : d)}>
                                    {d}
                                </button>
                            ))}
                            {tech && (
                                <button type="button" className="filter" aria-pressed="true" aria-label={`${copy.filters.clear} : ${tech}`} onClick={() => setFilter('tech', '')}>
                                    {copy.filters.tech(tech)}
                                    <FiX aria-hidden="true" />
                                </button>
                            )}
                        </div>
                    )}
                </div>
            </header>

            {featured.length > 0 && (
                <section className="block" aria-labelledby="featured-title">
                    <div className="wall-head">
                        <h2 className="section-title" id="featured-title">
                            {copy.featuredProjects}
                        </h2>
                        {/* The geometry of a poster is data: here is how to read it. */}
                        <dl className="legend" aria-label={copy.legend.label}>
                            <div>
                                <dt className="legend__swatch legend__swatch--red" aria-hidden="true" />
                                <dd>{copy.legend.delivered}</dd>
                            </div>
                            <div>
                                <dt className="legend__swatch legend__swatch--stripes" aria-hidden="true" />
                                <dd>{copy.legend.progress}</dd>
                            </div>
                            <div>
                                <dt className="legend__swatch legend__swatch--screen" aria-hidden="true" />
                                <dd>{copy.legend.open}</dd>
                            </div>
                            <div>
                                <dt className="legend__swatch legend__swatch--bars" aria-hidden="true" />
                                <dd>{copy.legend.bars}</dd>
                            </div>
                        </dl>
                    </div>
                    <ul className="wall">
                        {/* The lead poster takes the wall's large cell; the others stand beside it, smaller. */}
                        {featured.map((project, index) => (
                            <li key={project.id} style={{ viewTransitionName: `card-${project.slug}` }}>
                                <Poster project={project} copy={copy} lang={lang} lead={index === 0 && featured.length > 1} />
                            </li>
                        ))}
                    </ul>
                </section>
            )}

            {others.length > 0 && (
                <section className="block" aria-labelledby="others-title">
                    <h2 className="section-title" id="others-title">
                        {copy.otherProjects}
                    </h2>
                    <ul className="register">
                        {others.map((project) => (
                            <li key={project.id} style={{ viewTransitionName: `card-${project.slug}` }}>
                                <Row project={project} copy={copy} lang={lang} />
                            </li>
                        ))}
                    </ul>
                </section>
            )}

            {filtering && featured.length + others.length === 0 && (
                <section className="block">
                    <p className="page-intro">{copy.filters.empty}</p>
                </section>
            )}
        </>
    );
}
