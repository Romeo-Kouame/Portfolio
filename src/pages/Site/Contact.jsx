import React from 'react';
import { Helmet } from 'react-helmet';
import { useLocation } from 'react-router-dom';
import { FiDownload } from 'react-icons/fi';

import { useSite } from '../../components/Site/SiteContext';
import { CopyEmail, socialChannels } from '../../components/Site/parts';
import { shortName } from '../../components/Site/useSiteContent';
import { track } from '../../components/Site/track';
import { pick } from '../../components/Site/content';
import ContactForm from '../../components/Site/ContactForm';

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
            <header className="page-head grid-row">
                <div className="cell">
                    <h1 className="page-title">{copy.closing}</h1>
                </div>
                <div className="cell page-head__aside">
                    <p className="page-intro">{copy.contactLede}</p>
                </div>
            </header>
            <section className="contact grid-row" aria-label={copy.contact}>
                <div className="cell">
                    <ContactForm copy={copy.form} email={contact.email} initialMessage={initialMessage} />
                </div>
                <div className="cell" id="reseaux">
                    <h2 className="label">{copy.channelsTitle}</h2>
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
                    {header.resumeUrl && (
                        <a className="btn btn--red btn--big contact__cv" href={header.resumeUrl} target="_blank" rel="noreferrer" download={copy.cvFile} onClick={() => track('cv_download', { from: 'contact' })}>
                            <FiDownload aria-hidden="true" />
                            {copy.cv}
                        </a>
                    )}
                </div>
            </section>
        </>
    );
}
