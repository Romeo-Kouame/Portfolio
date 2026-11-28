import React from 'react';
import { Helmet } from 'react-helmet';
import { Link } from 'react-router-dom';
import { FiArrowRight } from 'react-icons/fi';

import { useSite } from '../../components/Site/SiteContext';
import { NAV } from '../../components/Site/parts';

// A lost visitor still finds the three doors and the way home.
export default function NotFound() {
    const { content, copy } = useSite();
    return (
        <>
            <Helmet>
                <title>{`404 — ${content.header.name}`}</title>
                <meta name="robots" content="noindex" />
            </Helmet>
            <header className="page-head grid-row">
                <div className="cell">
                    <p className="page-title page-title--number" aria-hidden="true">
                        404
                    </p>
                </div>
                <div className="cell page-head__aside">
                    <h1 className="section-title section-title--big">{copy.notFound.title}</h1>
                    <p className="page-intro">{copy.notFound.text}</p>
                    <Link className="btn btn--line" to="/">
                        {copy.notFound.home}
                    </Link>
                </div>
            </header>
            <nav className="doors" aria-label={copy.menu}>
                {NAV.map((item) => (
                    <Link className="door" to={item.to} key={item.to}>
                        <span className="door__name">{copy.nav[item.key]}</span>
                        <span className="door__desc">{copy.pages[item.key].door}</span>
                        <FiArrowRight className="door__arrow" aria-hidden="true" />
                    </Link>
                ))}
            </nav>
        </>
    );
}
