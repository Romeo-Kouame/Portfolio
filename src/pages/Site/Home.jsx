import React from 'react';
import { Helmet } from 'react-helmet';
import { Link } from 'react-router-dom';
import { FiArrowRight, FiArrowUpRight, FiDownload, FiEdit3 } from 'react-icons/fi';

import { useSite } from '../../components/Site/SiteContext';
import { ProofText, posterDate } from '../../components/Site/parts';
import Mark from '../../components/Site/Mark';
import { shortName } from '../../components/Site/useSiteContent';
import { track } from '../../components/Site/track';
import { formatPeriodLabel } from '../../utils/formatPeriod';
import { externalUrl } from '../../utils/externalUrl';
import { pick } from '../../components/Site/content';
import { headerData as headerFallback } from '../../data/headerData';

// The tagline's last word carries the signal red: what he delivers.
function Tagline({ text }) {
    const m = String(text).match(/^(.*\s)(\S+?)([.!?…]*)$/u);
    if (!m) return text;
    return (
        <>
            {m[1]}
            <span className="hero__signal">{m[2]}</span>
            {m[3]}
        </>
    );
}

function subtitleOf(project) {
    return String(project.projectName || '').split(' — ').slice(1).join(' — ');
}

function Evidence({ project, copy, lang }) {
    const status = project.status && copy.statuses[project.status];
    const proof = pick(project.proof, lang);
    if (!status && !proof) return null;
    return (
        <p className="evidence">
            {status && <span className={project.status === 'delivered' ? 'is-delivered' : undefined}>{status}</span>}
            {proof && (
                <span>
                    <ProofText text={proof} />
                </span>
            )}
        </p>
    );
}

export default function Home() {
    const { content, copy, lang } = useSite();
    const { header, projects, contact, experiences, education, skills, testimonials } = content;
    // Content saved before the tagline field existed has no key at all: use the
    // bundled one. An emptied field stays empty.
    const tagline = pick(header.tagline === undefined ? headerFallback.tagline : header.tagline, lang);
    const [lead, ...rest] = projects.featured;
    const current = experiences.find((item) => item.endYear === 'Present');
    const degree = education[0];
    const mainStack = skills.filter((s) => ['backend', 'frontend', 'database'].includes(s.category)).slice(0, 6);
    const quotes = (testimonials || []).filter((t) => pick(t.quote, lang) && t.name);

    return (
        <>
            <Helmet>
                <title>{`${header.name} — Portfolio`}</title>
            </Helmet>

            <section className="hero grid-row" aria-labelledby="hero-title">
                <div className="hero__words cell">
                    <h1 className="hero__title" id="hero-title">
                        {tagline ? <Tagline text={tagline} /> : header.name}
                    </h1>
                    <p className="hero__role">{pick(header.title, lang)}</p>
                    <div className="hero__actions">
                        {header.resumeUrl && (
                            <a className="btn btn--red btn--big" href={header.resumeUrl} target="_blank" rel="noreferrer" download={copy.cvFile} onClick={() => track('cv_download', { from: 'hero' })}>
                                <FiDownload aria-hidden="true" />
                                {copy.cv}
                            </a>
                        )}
                        <Link className="btn btn--line btn--big" to="/contact">
                            <FiEdit3 aria-hidden="true" />
                            {copy.writeMe}
                        </Link>
                    </div>
                    {lead && (
                        <Link className="arrow-link" to={`/projets/${lead.slug}`}>
                            {copy.leadCase(shortName(lead))}
                            <FiArrowRight aria-hidden="true" />
                        </Link>
                    )}
                </div>

                {lead && (
                    <article className="poster cell" aria-labelledby="lead-title">
                        {(lead.date || lead.status) && (
                            <p className="poster__meta">
                                {lead.date && <span>{posterDate(lead.date)}</span>}
                                {lead.status && <span>{copy.statuses[lead.status]}</span>}
                            </p>
                        )}
                        <h2 className="poster__title" id="lead-title">
                            {lead.logoUrl && <img className="poster__logo" src={lead.logoUrl} alt="" width="48" height="48" />}
                            {shortName(lead)}
                        </h2>
                        {subtitleOf(lead) && <p className="poster__sub">{subtitleOf(lead)}</p>}
                        <Mark project={lead} className="poster__mark" />
                        <Evidence project={lead} copy={copy} lang={lang} />
                        <div className="poster__actions">
                            <Link className="arrow-link" to={`/projets/${lead.slug}`}>
                                {copy.readCase}
                                <FiArrowRight aria-hidden="true" />
                            </Link>
                            {lead.demo && (
                                <a className="arrow-link" href={externalUrl(lead.demo)} target="_blank" rel="noreferrer">
                                    {copy.liveSite}
                                    <FiArrowUpRight aria-hidden="true" />
                                </a>
                            )}
                        </div>
                    </article>
                )}

                {rest.length > 0 && (
                    <nav className="series cell" aria-labelledby="series-title">
                        <div className="series__head">
                            <h2 className="label" id="series-title">
                                {copy.featuredProjects}
                            </h2>
                            <Link className="arrow-link arrow-link--small" to="/projets">
                                {copy.seeAll}
                                <FiArrowRight aria-hidden="true" />
                            </Link>
                        </div>
                        <ol className="series__list">
                            {rest.map((project) => (
                                <li key={project.id}>
                                    <Link className="series__item" to={`/projets/${project.slug}`}>
                                        <span className="series__text">
                                            <span className="series__name">
                                                {/* each word unbreakable: "Multi-tenant" never splits at its hyphen */}
                                                {shortName(project)
                                                    .split(' ')
                                                    .map((word, i) => (
                                                        <React.Fragment key={i}>
                                                            {i > 0 && ' '}
                                                            <span className="nowrap">{word}</span>
                                                        </React.Fragment>
                                                    ))}
                                                <FiArrowRight className="series__arrow" aria-hidden="true" />
                                            </span>
                                            <span className="series__domain">{pick(project.domain, lang)}</span>
                                        </span>
                                        <Mark project={project} className="series__mark" />
                                    </Link>
                                </li>
                            ))}
                        </ol>
                        {projects.others.length > 0 && (
                            <div className="series__also">
                                <p className="label">{copy.otherProjects}</p>
                                <ul>
                                    {projects.others.map((project) => (
                                        <li key={project.id}>
                                            <Link to={`/projets/${project.slug}`}>{shortName(project)}</Link>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}
                    </nav>
                )}
            </section>

            {/* The facts row, under one rule: today, the stack, how to reach him, the degree. */}
            <section className="facts-row grid-row" aria-label={copy.career}>
                {current && (
                    <div className="cell">
                        <h2 className="label">{copy.now}</h2>
                        <p className="facts-row__big">{pick(current.jobtitle, lang)}</p>
                        <p className="facts-row__muted">
                            {current.company} · {copy.since} {formatPeriodLabel(current.startYear, lang)}
                        </p>
                    </div>
                )}
                {mainStack.length > 0 && (
                    <div className="cell">
                        <h2 className="label">{copy.mainStack}</h2>
                        <p className="facts-row__list">{mainStack.map((s) => s.name).join(' · ')}</p>
                        <Link className="arrow-link arrow-link--small" to="/parcours#competences">
                            {copy.pages.stack.title}
                            <FiArrowRight aria-hidden="true" />
                        </Link>
                    </div>
                )}
                {degree && (
                    <div className="cell">
                        <h2 className="label">{copy.degree}</h2>
                        <p className="facts-row__big">{pick(degree.diploma, lang)}</p>
                        <p className="facts-row__muted">
                            {pick(degree.field, lang)}
                            {pick(degree.field, lang) ? ' · ' : ''}
                            {pick(degree.institution, lang)}
                        </p>
                    </div>
                )}
            </section>

            {quotes.length > 0 && (
                <section className="quotes grid-row" aria-labelledby="quotes-title">
                    <h2 className="section-title cell" id="quotes-title">
                        {copy.testimonials}
                    </h2>
                    {quotes.map((item) => (
                        <figure className="quote cell" key={item.id || item.name}>
                            <blockquote>
                                <p>{pick(item.quote, lang)}</p>
                            </blockquote>
                            <figcaption>
                                <span className="quote__name">{item.name}</span>
                                {pick(item.role, lang) && <span className="quote__role">{pick(item.role, lang)}</span>}
                            </figcaption>
                        </figure>
                    ))}
                </section>
            )}
        </>
    );
}
