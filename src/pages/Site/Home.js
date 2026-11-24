import React from 'react';
import { Helmet } from 'react-helmet';
import { Link } from 'react-router-dom';
import { FiArrowRight, FiArrowUpRight, FiDownload } from 'react-icons/fi';

import { useSite } from '../../components/Lagune/site/SiteContext';
import { NAV, SocialIcons, Ticker } from '../../components/Lagune/site/parts';
import { RevealText } from '../../components/Lagune/site/motion';
import { shortName } from '../../components/Lagune/site/useSiteContent';
import { pick } from '../../components/Lagune/content';

// Keeps a short label's last two words together ("paiement mobile money").
function bindLast(text) {
    return String(text || '').replace(/ (\S+)$/, ' $1');
}

export default function Home() {
    const { content, copy, lang } = useSite();
    const { header, projects, contact } = content;

    return (
        <>
            <Helmet>
                <title>{`${header.name} — Portfolio`}</title>
            </Helmet>

            <section className="hero" aria-labelledby="hero-name">
                <div className="hero__calm">
                    <div className="hero__id" data-calm>
                        {header.photoUrl && (
                            <figure className="hero__portrait" data-speed="-0.05">
                                <img className="hero__photo" src={header.photoUrl} alt={header.name} width="152" height="190" />
                            </figure>
                        )}
                        <SocialIcons contact={contact} label={copy.socialsLabel} />
                        {pick(header.availabilityLabel, lang) && <p className="hero__status">{pick(header.availabilityLabel, lang)}</p>}
                    </div>
                    <RevealText as="h1" id="hero-name" className="hero__name" text={header.name} data-calm data-speed="0.06" />
                    <p className="hero__role" data-calm>
                        {pick(header.title, lang)}
                    </p>
                    <div className="hero__actions" data-calm>
                        {header.resumeUrl && (
                            <a className="glow-cta" href={header.resumeUrl} target="_blank" rel="noreferrer" download data-magnetic="0.3">
                                <FiDownload aria-hidden="true" />
                                {copy.cv}
                            </a>
                        )}
                        <Link className="ghost-link" to="/contact" data-magnetic="0.25">
                            {copy.writeMe}
                            <FiArrowRight aria-hidden="true" />
                        </Link>
                    </div>
                    <p className="hero__hint" data-calm>
                        {copy.hint}
                    </p>
                </div>

                {projects.featured.length > 0 && (
                    <nav className="currents" aria-label={copy.currents} data-calm>
                        <ol>
                            {projects.featured.map((project, index) => {
                                const status = project.status && copy.statuses[project.status];
                                const proof = pick(project.proof, lang);
                                const evidence = [status, proof].filter(Boolean).join(' · ');
                                return (
                                    <li key={project.id} style={{ '--i': index }}>
                                        <Link className="current" to={`/projets/${project.slug}`}>
                                            <span className="current__name">{shortName(project)}</span>
                                            <span className="current__facts">{bindLast(pick(project.domain, lang))}</span>
                                            {evidence && <span className="current__evidence">{evidence}</span>}
                                        </Link>
                                    </li>
                                );
                            })}
                        </ol>
                    </nav>
                )}
                <Ticker items={copy.ticker} />
            </section>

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
        </>
    );
}
