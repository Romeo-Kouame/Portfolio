import React, { useContext, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import { Link } from 'react-router-dom';
import { FiArrowLeft, FiPrinter } from 'react-icons/fi';

import './cv.css';
import { LanguageContext } from '../../contexts/LanguageContext';
import { laguneCopy } from '../../components/Lagune/laguneCopy';
import { pick, period } from '../../components/Lagune/content';
import { formatPeriodLabel } from '../../utils/formatPeriod';
import { displayUrl } from '../../components/Lagune/content';
import { shortName, useSiteContent } from '../../components/Lagune/site/useSiteContent';
import { getLanguageLevelLabel } from '../../data/languageLevels';

const ORDER = ['backend', 'frontend', 'database', 'devops', 'design', 'other'];

// The résumé as a page: same content as the site (edited in the admin), set
// for reading and printing. For recruiters who would rather not open a PDF.
export default function CvPage() {
    const { language } = useContext(LanguageContext);
    const lang = language === 'en' ? 'en' : 'fr';
    const copy = laguneCopy[lang];
    const { header, experiences, education, skills, languages, contact, projects } = useSiteContent();

    useEffect(() => {
        document.documentElement.lang = lang;
    }, [lang]);

    const groups = ORDER.map((category) => ({
        category,
        names: skills.filter((s) => (s.category || 'other') === category).map((s) => s.name),
    })).filter((g) => g.names.length > 0);

    const links = [
        contact.email && { label: contact.email, href: `mailto:${contact.email}` },
        contact.phone && { label: contact.phone, href: `tel:${String(contact.phone).replace(/\s+/g, '')}` },
        contact.linkedIn && { label: displayUrl(contact.linkedIn), href: contact.linkedIn },
        contact.github && { label: displayUrl(contact.github), href: contact.github },
    ].filter(Boolean);

    return (
        <div className="cv">
            <Helmet>
                <title>{`${copy.cvPage.title} — ${header.name}`}</title>
            </Helmet>
            <div className="cv__bar">
                <Link to="/">
                    <FiArrowLeft aria-hidden="true" />
                    {copy.cvPage.back}
                </Link>
                <button type="button" onClick={() => window.print()}>
                    <FiPrinter aria-hidden="true" />
                    {copy.cvPage.print}
                </button>
            </div>

            <main className="cv__sheet">
                <header className="cv__head">
                    <h1>{header.name}</h1>
                    <p className="cv__role">{pick(header.title, lang)}</p>
                    {pick(header.description, lang) && <p className="cv__summary">{pick(header.description, lang)}</p>}
                    <ul className="cv__links" aria-label={copy.cvPage.contact}>
                        {links.map((link) => (
                            <li key={link.href}>
                                <a href={link.href}>{link.label}</a>
                            </li>
                        ))}
                        {pick(contact.address, lang) && <li>{pick(contact.address, lang)}</li>}
                    </ul>
                </header>

                <section>
                    <h2>{copy.experience}</h2>
                    {experiences.map((item) => (
                        <div className="cv__item" key={item.id}>
                            <p className="cv__when">
                                {item.endYear === 'Present' ? `${copy.since} ${formatPeriodLabel(item.startYear, lang)}` : period(item.startYear, item.endYear, lang, copy)}
                            </p>
                            <p className="cv__what">
                                <strong>{pick(item.jobtitle, lang)}</strong>, {item.company}
                            </p>
                        </div>
                    ))}
                </section>

                <section>
                    <h2>{copy.education}</h2>
                    {education.map((item) => (
                        <div className="cv__item" key={item.id}>
                            <p className="cv__when">{period(item.startYear, item.endYear, lang, copy)}</p>
                            <p className="cv__what">
                                <strong>
                                    {pick(item.diploma, lang)}
                                    {pick(item.field, lang) ? `, ${pick(item.field, lang)}` : ''}
                                </strong>
                                , {pick(item.institution, lang)}
                            </p>
                        </div>
                    ))}
                </section>

                <section>
                    <h2>{copy.cvPage.projects}</h2>
                    {projects.featured.map((project) => (
                        <div className="cv__item" key={project.id}>
                            <p className="cv__when">{pick(project.domain, lang)}</p>
                            <p className="cv__what">
                                <strong>{shortName(project)}</strong>
                                {pick(project.proof, lang) ? ` · ${pick(project.proof, lang)}` : ''}
                                {pick(project.projectDesc, lang) && <span className="cv__desc">{pick(project.projectDesc, lang)}</span>}
                            </p>
                        </div>
                    ))}
                </section>

                <section>
                    <h2>{copy.skills}</h2>
                    {groups.map((group) => (
                        <div className="cv__item" key={group.category}>
                            <p className="cv__when">{copy.skillGroups[group.category]}</p>
                            <p className="cv__what">{group.names.join(', ')}</p>
                        </div>
                    ))}
                    {languages.length > 0 && (
                        <div className="cv__item">
                            <p className="cv__when">{copy.skillGroups.languages}</p>
                            <p className="cv__what">
                                {languages
                                    .map((l) => `${pick(l.name, lang)}${l.level ? ` (${getLanguageLevelLabel(l.level, lang)})` : ''}`)
                                    .join(', ')}
                            </p>
                        </div>
                    )}
                </section>
            </main>
        </div>
    );
}
