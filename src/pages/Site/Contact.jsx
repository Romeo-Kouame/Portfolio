import React from 'react';
import { Helmet } from 'react-helmet';
import { useLocation } from 'react-router-dom';
import { FiDownload } from 'react-icons/fi';

import { useSite } from '../../components/Lagune/site/SiteContext';
import { CopyEmail, socialChannels } from '../../components/Lagune/site/parts';
import { RevealText } from '../../components/Lagune/site/motion';
import { shortName } from '../../components/Lagune/site/useSiteContent';
import { track } from '../../components/Lagune/site/track';
import { pick } from '../../components/Lagune/content';
import ContactForm from '../../components/Lagune/ContactForm';

export default function Contact() {
    const { content, copy, lang } = useSite();
    const { header, contact, projects } = content;
    const channels = socialChannels(contact).filter((c) => c.key !== 'email');
    // Arriving from a case study: the message already names the project.
    const slug = new URLSearchParams(useLocation().search).get('projet');
    const about = slug && projects.all.find((p) => p.slug === slug);
    const initialMessage = about ? copy.aboutProject(shortName(about)) : '';

    return (
        <>
            <Helmet>
                <title>{`${copy.pages.contact.title} — ${header.name}`}</title>
            </Helmet>
            <section className="page-head band--contact contact-head">
                <RevealText as="h1" className="closing" text={copy.closing} data-calm />
                <p className="contact__lede" data-calm>
                    {copy.contactLede}
                </p>
            </section>
            <section className="band band--flush" aria-label={copy.contact}>
                <div className="contact" data-calm>
                    <ContactForm copy={copy.form} email={contact.email} initialMessage={initialMessage} />
                    <div className="channels-wrap" id="reseaux">
                        {header.resumeUrl && (
                            <a
                                className="glow-cta"
                                href={header.resumeUrl}
                                target="_blank"
                                rel="noreferrer"
                                download={copy.cvFile}
                                data-magnetic="0.15"
                                data-attract
                                onClick={() => track('cv_download', { from: 'contact' })}
                            >
                                <FiDownload aria-hidden="true" />
                                {copy.cv}
                            </a>
                        )}
                        <h2 className="channels__title">{copy.channelsTitle}</h2>
                        <dl className="channels">
                            {contact.email && (
                                <div>
                                    <dt>{copy.channels.email}</dt>
                                    <dd>
                                        <CopyEmail email={contact.email} copy={copy} />
                                    </dd>
                                </div>
                            )}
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
