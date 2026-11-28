import React from 'react';
import { Helmet } from 'react-helmet';
import { Link } from 'react-router-dom';
import { FiArrowRight, FiArrowUpRight, FiDownload } from 'react-icons/fi';

import { useSite } from '../../components/Lagune/site/SiteContext';
import { FlowSchema, NAV, ProjectProof, ProofText, SocialIcons, Ticker, flowSteps } from '../../components/Lagune/site/parts';
import { RevealText } from '../../components/Lagune/site/motion';
import { shortName } from '../../components/Lagune/site/useSiteContent';
import { track } from '../../components/Lagune/site/track';
import { pick } from '../../components/Lagune/content';
import { headerData as headerFallback } from '../../data/headerData';

// Keeps a short label's last two words together ("paiement mobile money").
function bindLast(text) {
    return String(text || '').replace(/ (\S+)$/, ' $1');
}

// The tagline's last word is the one that lights when the arrival wake
// passes under it ("Du besoin métier au logiciel en production.").
function Pitch({ text }) {
    const m = String(text).match(/^(.*\s)(\S+?)([.!?…]*)$/u);
    if (!m) return text;
    return (
        <>
            {m[1]}
            <span className="hero__lit">{m[2]}</span>
            {m[3]}
        </>
    );
}

function subtitleOf(project) {
    return String(project.projectName || '').split(' — ').slice(1).join(' — ');
}

export default function Home() {
    const { content, copy, lang } = useSite();
    const { header, projects, contact, testimonials } = content;
    // Content saved before the tagline field existed has no key at all: use the
    // bundled one. An emptied field stays empty.
    const tagline = pick(header.tagline === undefined ? headerFallback.tagline : header.tagline, lang);
    const availability = pick(header.availabilityLabel, lang);
    // The lead project: the first featured one, shown as proof when it has a flow.
    const lead = projects.featured[0];
    const leadHasFlow = lead && flowSteps(lead, lang).length > 1;
    const quotes = (testimonials || []).filter((t) => pick(t.quote, lang) && t.name);

    return (
        <>
            <Helmet>
                <title>{`${header.name} — Portfolio`}</title>
            </Helmet>

            <section className="hero" aria-labelledby="hero-name">
                <div className="hero__calm">
                    <div className="hero__text">
                        <RevealText as="h1" id="hero-name" className="hero__name" text={header.name} data-calm />
                        {tagline && (
                            <p className="hero__pitch" data-calm>
                                <Pitch text={tagline} />
                            </p>
                        )}
                        <p className="hero__role" data-calm>
                            {pick(header.title, lang)}
                        </p>
                        <div className="hero__actions" data-calm>
                            {header.resumeUrl && (
                                <a
                                    className="glow-cta"
                                    href={header.resumeUrl}
                                    target="_blank"
                                    rel="noreferrer"
                                    download={copy.cvFile}
                                    data-magnetic="0.15"
                                    data-attract
                                    onClick={() => track('cv_download', { from: 'hero' })}
                                >
                                    <FiDownload aria-hidden="true" />
                                    {copy.cv}
                                </a>
                            )}
                            <Link className="ghost-link" to="/contact">
                                {copy.writeMe}
                                <FiArrowRight aria-hidden="true" />
                            </Link>
                        </div>
                        {lead && (
                            <Link className="hero__lead" to={`/projets/${lead.slug}`} data-calm>
                                {copy.leadCase(shortName(lead))}
                                <FiArrowUpRight aria-hidden="true" />
                            </Link>
                        )}
                    </div>

                    <div className="hero__id" data-calm>
                        {header.photoUrl && (
                            <figure className="hero__portrait" data-speed="-0.05">
                                <img className="hero__photo" src={header.photoUrl} alt={header.name} width="240" height="300" />
                            </figure>
                        )}
                        {availability && (
                            <p className={`hero__status${header.availabilityStatus === 'busy' ? ' is-busy' : ''}`}>
                                <span className="hero__status-dot" aria-hidden="true" />
                                {availability}
                            </p>
                        )}
                        <SocialIcons contact={contact} label={copy.socialsLabel} />
                    </div>
                </div>

                {projects.featured.length > 0 && (
                    <nav className="currents" aria-label={copy.currents} data-calm>
                        <ol>
                            {projects.featured.map((project, index) => {
                                const status = project.status && copy.statuses[project.status];
                                const proof = pick(project.proof, lang);
                                return (
                                    <li key={project.id} style={{ '--i': index }}>
                                        <Link className="current" to={`/projets/${project.slug}`}>
                                            <span className="current__name">{shortName(project)}</span>
                                            <span className="current__facts">{bindLast(pick(project.domain, lang))}</span>
                                            {(status || proof) && (
                                                <span className="current__evidence">
                                                    {status}
                                                    {status && proof ? ' · ' : ''}
                                                    {proof && <ProofText text={proof} />}
                                                </span>
                                            )}
                                        </Link>
                                    </li>
                                );
                            })}
                        </ol>
                    </nav>
                )}
                <Ticker items={copy.ticker} />
            </section>

            {leadHasFlow ? (
                // The proof itself, not a menu: the lead case study, its facts and its flow.
                <section className="band lead" aria-labelledby="lead-title">
                    <div className="lead__head" data-calm>
                        <RevealText as="h2" id="lead-title" className="band__title lead__title" text={shortName(lead)} />
                        {subtitleOf(lead) && <p className="project__subtitle">{subtitleOf(lead)}</p>}
                        <ProjectProof project={{ ...lead, demo: '', code: '' }} copy={copy} lang={lang} />
                        {pick(lead.projectDesc, lang) && <p className="lead__desc">{pick(lead.projectDesc, lang)}</p>}
                    </div>
                    <FlowSchema project={lead} copy={copy} lang={lang} />
                    <Link className="ghost-link lead__more" to={`/projets/${lead.slug}`}>
                        {copy.readCase}
                        <FiArrowRight aria-hidden="true" />
                    </Link>
                </section>
            ) : (
                <section className="band doors" aria-labelledby="doors-title">
                    <RevealText as="h2" id="doors-title" className="band__title" text={copy.doors} data-calm />
                    <ul className="doors__list" data-calm>
                        {NAV.map((item) => (
                            <li key={item.to}>
                                <Link className="door" to={item.to}>
                                    <span className="door__name">{copy.nav[item.key]}</span>
                                    <span className="door__desc">{copy.pages[item.key].door}</span>
                                    <FiArrowUpRight className="door__arrow" aria-hidden="true" />
                                </Link>
                            </li>
                        ))}
                    </ul>
                </section>
            )}

            {quotes.length > 0 && (
                <section className="band quotes" aria-labelledby="quotes-title">
                    <h2 className="band__title" id="quotes-title" data-calm>
                        {copy.testimonials}
                    </h2>
                    <ul className="quotes__list" data-calm>
                        {quotes.map((item) => (
                            <li key={item.id || item.name}>
                                <figure className="quote">
                                    <blockquote>
                                        <p>{pick(item.quote, lang)}</p>
                                    </blockquote>
                                    <figcaption>
                                        <span className="quote__name">{item.name}</span>
                                        {pick(item.role, lang) && <span className="quote__role">{pick(item.role, lang)}</span>}
                                    </figcaption>
                                </figure>
                            </li>
                        ))}
                    </ul>
                </section>
            )}
        </>
    );
}
