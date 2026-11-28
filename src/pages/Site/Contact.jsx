import React from 'react';
import { Helmet } from 'react-helmet';
import { FiDownload } from 'react-icons/fi';

import { useSite } from '../../components/Lagune/site/SiteContext';
import { socialChannels } from '../../components/Lagune/site/parts';
import { RevealText } from '../../components/Lagune/site/motion';
import { pick } from '../../components/Lagune/content';
import ContactForm from '../../components/Lagune/ContactForm';

export default function Contact() {
    const { content, copy, lang } = useSite();
    const { header, contact } = content;
    const channels = socialChannels(contact);

    return (
        <>
            <Helmet>
                <title>{`${copy.pages.contact.title} — ${header.name}`}</title>
            </Helmet>
            <section className="page-head band--contact">
                <RevealText as="h1" className="closing" text={copy.closing} data-calm />
                <p className="contact__lede" data-calm>
                    {copy.contactLede}
                </p>
                {header.resumeUrl && (
                    <a className="glow-cta glow-cta--big" href={header.resumeUrl} target="_blank" rel="noreferrer" download data-magnetic="0.3">
                        <FiDownload aria-hidden="true" />
                        {copy.cv}
                    </a>
                )}
            </section>
            <section className="band band--flush" aria-label={copy.contact}>
                <div className="contact" data-calm>
                    <ContactForm copy={copy.form} />
                    <div className="channels-wrap" id="reseaux">
                    <h2 className="channels__title">{copy.channelsTitle}</h2>
                    <dl className="channels">
                        {contact.phone && (
                            <div>
                                <dt>{copy.channels.phone}</dt>
                                <dd>
                                    <a href={`tel:${String(contact.phone).replace(/\s+/g, '')}`}>{contact.phone}</a>
                                </dd>
                            </div>
                        )}
                        {channels.map(({ key, label, href, handle, external }) => (
                            <div key={key}>
                                <dt>{copy.channels[key] || label}</dt>
                                <dd>
                                    <a href={href} {...(external ? { target: '_blank', rel: 'noreferrer' } : {})}>
                                        {handle}
                                    </a>
                                </dd>
                            </div>
                        ))}
                        {pick(contact.address, lang) && (
                            <div>
                                <dt>{copy.channels.location}</dt>
                                <dd>{pick(contact.address, lang)}</dd>
                            </div>
                        )}
                    </dl>
                    </div>
                </div>
            </section>
        </>
    );
}
