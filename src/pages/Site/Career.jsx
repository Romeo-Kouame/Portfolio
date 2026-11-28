import React from 'react';
import { Helmet } from 'react-helmet';

import { useSite } from '../../components/Lagune/site/SiteContext';
import { CareerLedgers } from '../../components/Lagune/site/parts';
import { RevealText } from '../../components/Lagune/site/motion';
import StackSection from './Stack';

export default function Career() {
    const { content, copy, lang } = useSite();
    const page = copy.pages.career;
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
            </section>
            <section className="band band--flush" aria-label={page.title}>
                <CareerLedgers experiences={content.experiences} education={content.education} copy={copy} lang={lang} />
            </section>
            <StackSection />
        </>
    );
}
