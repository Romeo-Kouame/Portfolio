import React from 'react';
import { Helmet } from 'react-helmet';
import { Link } from 'react-router-dom';
import { FiArrowLeft, FiArrowUpRight } from 'react-icons/fi';

import { useSite } from '../../components/Lagune/site/SiteContext';
import { NAV } from '../../components/Lagune/site/parts';
import { RevealText } from '../../components/Lagune/site/motion';

// A lost visitor still finds the three doors and the way home.
export default function NotFound() {
    const { content, copy } = useSite();
    return (
        <>
            <Helmet>
                <title>{`${copy.notFound.title} — ${content.header.name}`}</title>
                <meta name="robots" content="noindex" />
            </Helmet>
            <section className="page-head" data-calm>
                <RevealText as="h1" className="page-head__title" text={copy.notFound.title} />
                <p className="page-head__intro">{copy.notFound.text}</p>
                <Link className="ghost-link not-found__home" to="/">
                    <FiArrowLeft aria-hidden="true" />
                    {copy.notFound.home}
                </Link>
            </section>
            <section className="band band--flush" aria-label={copy.menu}>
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
