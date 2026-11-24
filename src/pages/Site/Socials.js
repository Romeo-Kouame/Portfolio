import React from 'react';
import { Helmet } from 'react-helmet';
import { FiArrowUpRight } from 'react-icons/fi';

import { useSite } from '../../components/Lagune/site/SiteContext';
import { socialChannels } from '../../components/Lagune/site/parts';
import { RevealText } from '../../components/Lagune/site/motion';

export default function Socials() {
    const { content, copy } = useSite();
    const page = copy.pages.socials;
    const channels = socialChannels(content.contact);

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
                <ul className="socials" data-calm>
                    {channels.map(({ key, label, href, handle, Icon, external }) => (
                        <li key={key}>
                            <a className="social" href={href} {...(external ? { target: '_blank', rel: 'noreferrer' } : {})}>
                                <span className="social__icon" data-magnetic="0.4">
                                    <Icon aria-hidden="true" />
                                </span>
                                <span className="social__label">{label}</span>
                                <span className="social__handle">{handle}</span>
                                <FiArrowUpRight className="social__arrow" aria-hidden="true" />
                            </a>
                        </li>
                    ))}
                </ul>
            </section>
        </>
    );
}
