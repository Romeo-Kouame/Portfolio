import React from 'react';
import { Helmet } from 'react-helmet';

import { useSite } from '../../components/Site/SiteContext';
import { CareerLedgers } from '../../components/Site/parts';
import StackSection from './Stack';

export default function Career() {
    const { content, copy, lang } = useSite();
    const page = copy.pages.career;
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
                </div>
            </header>
            <section className="block" aria-label={page.title}>
                <CareerLedgers experiences={content.experiences} education={content.education} copy={copy} lang={lang} />
            </section>
            <StackSection />
        </>
    );
}
