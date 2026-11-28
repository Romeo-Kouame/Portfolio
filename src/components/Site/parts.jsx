import React, { useContext, useEffect, useRef, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { FiArrowRight, FiCheck, FiCopy, FiDownload, FiMenu, FiMoon, FiPrinter, FiSun, FiX } from 'react-icons/fi';
import { FaEnvelope, FaFacebookF, FaGithub, FaInstagram, FaLinkedinIn, FaWhatsapp, FaYoutube } from 'react-icons/fa';

import { ThemeContext } from '../../contexts/ThemeContext';
import { LanguageContext } from '../../contexts/LanguageContext';
import { externalUrl } from '../../utils/externalUrl';
import { formatPeriodLabel } from '../../utils/formatPeriod';
import { pick, projectFigures, displayUrl, period } from './content';
import { withTransition } from './transition';
import { track } from './track';

// Three doors only: what he built, where he comes from (with his stack),
// how to reach him (with every channel).
export const NAV = [
    { to: '/projets', key: 'projects' },
    { to: '/parcours', key: 'career' },
    { to: '/contact', key: 'contact' },
];

// "2026-11" -> "11.2026", the way a poster dates its event.
export function posterDate(value) {
    const m = String(value || '').match(/^(\d{4})-(\d{2})/);
    return m ? `${m[2]}.${m[1]}` : '';
}

export function Status({ header, lang, label }) {
    const text = pick(header.availabilityLabel, lang);
    if (!text) return null;
    const busy = header.availabilityStatus === 'busy';
    return (
        <div className={`status${busy ? ' is-busy' : ''}`}>
            <p className="label">{label}</p>
            <p className="status__text">
                <span className="status__square" aria-hidden="true" />
                {text}
            </p>
        </div>
    );
}

const MENU = [{ to: '/', key: 'home', exact: true }, ...NAV];

// Language and theme, each named for what it does.
function Prefs({ copy, className }) {
    const { themeMode, toggleThemeMode } = useContext(ThemeContext);
    const { toggleLanguage } = useContext(LanguageContext);
    const ink = themeMode !== 'light';
    return (
        <div className={className}>
            <button type="button" lang={copy.langSwitch.lang} aria-label={copy.langSwitch.label} onClick={() => withTransition('fade', toggleLanguage)}>
                {copy.langName}
            </button>
            <button type="button" onClick={() => withTransition('theme', toggleThemeMode)}>
                {ink ? <FiSun aria-hidden="true" /> : <FiMoon aria-hidden="true" />}
                {ink ? copy.themeLight : copy.themeDark}
            </button>
        </div>
    );
}

// Wide screens: the menu runs across the top of the page, where every
// visitor looks for it, and stays there while the page scrolls.
export function TopNav({ copy }) {
    return (
        <header className="topnav">
            <nav className="topnav__links" aria-label={copy.menu}>
                {MENU.map((item) => (
                    <NavLink key={item.to} exact={item.exact} to={item.to} className="topnav__link" activeClassName="is-active">
                        <span className="rail__marker" aria-hidden="true" />
                        {copy.nav[item.key]}
                    </NavLink>
                ))}
            </nav>
            <Prefs copy={copy} className="topnav__prefs" />
        </header>
    );
}

// The rail: on a wide screen the first column of every page, fixed and never
// taller than the screen: the name, the portrait, the status and the CV.
// Below 1100 px: a bar (name, current page, CV, Menu) with a drawer that
// also carries the menu and the preferences.
export function Rail({ copy, header, lang, pageLabel }) {
    const [open, setOpen] = useState(false);
    const railRef = useRef(null);
    const toggleRef = useRef(null);

    // While the menu covers the screen, the page underneath does not scroll.
    useEffect(() => {
        const root = document.documentElement;
        root.classList.toggle('is-scroll-locked', open);
        return () => root.classList.remove('is-scroll-locked');
    }, [open]);

    useEffect(() => {
        if (!open) return undefined;
        const onKey = (e) => {
            if (e.key === 'Escape') {
                setOpen(false);
                toggleRef.current && toggleRef.current.focus();
            }
        };
        const onPointer = (e) => railRef.current && !railRef.current.contains(e.target) && setOpen(false);
        document.addEventListener('keydown', onKey);
        document.addEventListener('pointerdown', onPointer);
        return () => {
            document.removeEventListener('keydown', onKey);
            document.removeEventListener('pointerdown', onPointer);
        };
    }, [open]);

    const close = () => setOpen(false);

    return (
        <aside className={`rail${open ? ' is-open' : ''}`} ref={railRef}>
            <div className="rail__bar">
                <Link className="rail__name" to="/" onClick={close}>
                    {header.name}
                    {pageLabel && <span className="rail__page">{pageLabel}</span>}
                </Link>
                {header.resumeUrl && (
                    <a className="rail__cv-mini" href={header.resumeUrl} target="_blank" rel="noreferrer" download={copy.cvFile} aria-label={copy.cv} onClick={() => track('cv_download', { from: 'bar' })}>
                        <FiDownload aria-hidden="true" />
                        {copy.cvShort}
                    </a>
                )}
                <button ref={toggleRef} type="button" className="rail__menu" aria-expanded={open} aria-controls="rail-drawer" onClick={() => setOpen((v) => !v)}>
                    {open ? <FiX aria-hidden="true" /> : <FiMenu aria-hidden="true" />}
                    {open ? copy.menuClose : copy.menu}
                </button>
            </div>

            <div className="rail__drawer" id="rail-drawer">
                <nav className="rail__nav" aria-label={copy.menu}>
                    {MENU.map((item) => (
                        <NavLink key={item.to} exact={item.exact} to={item.to} className="rail__link" activeClassName="is-active" onClick={close}>
                            <span className="rail__marker" aria-hidden="true" />
                            {copy.nav[item.key]}
                            <FiArrowRight className="rail__arrow" aria-hidden="true" />
                        </NavLink>
                    ))}
                </nav>
                {header.photoUrl && (
                    // the portrait stands on a red rule, flush with the grid
                    <span className="rail__portrait">
                        <img className="rail__photo" src={header.photoUrl} alt={header.name} width="240" height="300" />
                    </span>
                )}
                <Prefs copy={copy} className="rail__prefs" />
                <Status header={header} lang={lang} label={copy.statusLabel} />
                {header.resumeUrl && (
                    <a className="btn btn--line rail__cv" href={header.resumeUrl} target="_blank" rel="noreferrer" download={copy.cvFile} onClick={() => track('cv_download', { from: 'rail' })}>
                        <FiDownload aria-hidden="true" />
                        {copy.cv}
                    </a>
                )}
            </div>
        </aside>
    );
}

// Phones: the four doors under the thumb, the current one marked in red.
export function Tabs({ copy }) {
    return (
        <nav className="tabs" aria-label={copy.quickActions}>
            <NavLink exact to="/" activeClassName="is-active">
                {copy.nav.home}
            </NavLink>
            {NAV.map((item) => (
                <NavLink key={item.to} to={item.to} activeClassName="is-active">
                    {copy.nav[item.key]}
                </NavLink>
            ))}
        </nav>
    );
}

// The address with a button that copies it: many recruiters write from
// their own mail tool rather than follow a mailto link.
export function CopyEmail({ email, copy, className = '' }) {
    const [done, setDone] = useState(false);
    useEffect(() => {
        if (!done) return undefined;
        const t = setTimeout(() => setDone(false), 2200);
        return () => clearTimeout(t);
    }, [done]);
    if (!email) return null;
    const onCopy = async () => {
        try {
            await navigator.clipboard.writeText(email);
            setDone(true);
            track('email_copied');
        } catch (err) {
            window.location.href = `mailto:${email}`;
        }
    };
    return (
        <span className={`copy-email ${className}`}>
            <a href={`mailto:${email}`}>
                {String(email).split('@')[0]}@<wbr />
                {String(email).split('@').slice(1).join('@')}
            </a>
            {/* Says what it does, then that it did it. */}
            <button type="button" className="copy-email__btn" onClick={onCopy} aria-label={`${copy.copyEmail} ${email}`}>
                {done ? <FiCheck aria-hidden="true" /> : <FiCopy aria-hidden="true" />}
                <span aria-live="polite">{done ? copy.copiedShort : copy.copyShort}</span>
            </button>
        </span>
    );
}

// A name whose words never split at a hyphen: "Multi-tenant" stays whole,
// lines break only between words.
export function KeepWords({ text }) {
    return String(text || '')
        .split(' ')
        .map((word, i) => (
            <React.Fragment key={i}>
                {i > 0 && ' '}
                <span className="nowrap">{word}</span>
            </React.Fragment>
        ));
}

// A proof that starts with a number puts the number forward: "138" then "tests".
export function ProofText({ text }) {
    const m = String(text || '').match(/^(\d[\d\s., ]*)(.*)$/);
    if (!m) return text;
    return (
        <>
            <strong className="proof__num">{m[1].trim()}</strong> {m[2].trim()}
        </>
    );
}

// Social and direct channels, in the order a recruiter reaches for them.
export function socialChannels(contact) {
    return [
        contact.linkedIn && { key: 'linkedIn', label: 'LinkedIn', href: externalUrl(contact.linkedIn), handle: displayUrl(contact.linkedIn), Icon: FaLinkedinIn, external: true },
        contact.github && { key: 'github', label: 'GitHub', href: externalUrl(contact.github), handle: displayUrl(contact.github), Icon: FaGithub, external: true },
        contact.whatsapp && { key: 'whatsapp', label: 'WhatsApp', href: externalUrl(contact.whatsapp), handle: contact.phone || displayUrl(contact.whatsapp), Icon: FaWhatsapp, external: true },
        contact.email && { key: 'email', label: 'E-mail', href: `mailto:${contact.email}`, handle: contact.email, Icon: FaEnvelope },
        contact.facebook && { key: 'facebook', label: 'Facebook', href: externalUrl(contact.facebook), handle: displayUrl(contact.facebook), Icon: FaFacebookF, external: true },
        contact.instagram && { key: 'instagram', label: 'Instagram', href: externalUrl(contact.instagram), handle: displayUrl(contact.instagram), Icon: FaInstagram, external: true },
        contact.youtube && { key: 'youtube', label: 'YouTube', href: externalUrl(contact.youtube), handle: displayUrl(contact.youtube), Icon: FaYoutube, external: true },
    ].filter(Boolean);
}

// The footer is the last call, on the grid: who, where to go, how to write, what's new.
export function SiteFooter({ copy, lang, header, contact, updated, lastProject, hideContact }) {
    return (
        <footer className={`foot${hideContact ? ' foot--short' : ''}`}>
            {/* On the contact page the channels are already on screen. */}
            {!hideContact && (
                <div className="foot__cell">
                    <p className="label">{copy.contact}</p>
                    <CopyEmail email={contact.email} copy={copy} />
                    {pick(contact.address, lang) && <p className="foot__muted">{pick(contact.address, lang)}</p>}
                </div>
            )}
            <nav className="foot__cell" aria-label={copy.menu}>
                <p className="label">{copy.menu}</p>
                <ul className="foot__nav link-list">
                    <li>
                        <Link to="/">{copy.nav.home}</Link>
                    </li>
                    {NAV.map((item) => (
                        <li key={item.to}>
                            <Link to={item.to}>{copy.nav[item.key]}</Link>
                        </li>
                    ))}
                    <li>
                        <Link to="/cv">{copy.cvPage.title}</Link>
                    </li>
                </ul>
            </nav>
            <div className="foot__cell">
                {lastProject ? (
                    <>
                        <p className="label">{copy.lastProject}</p>
                        <Link className="arrow-link" to={`/projets/${lastProject.slug}`}>
                            {lastProject.name}
                            <FiArrowRight aria-hidden="true" />
                        </Link>
                        {lastProject.label && <p className="foot__muted">{lastProject.label}</p>}
                    </>
                ) : (
                    updated && (
                        <>
                            <p className="label">{copy.updated}</p>
                            <time dateTime={updated.iso}>{updated.label}</time>
                        </>
                    )
                )}
            </div>
            <div className="foot__cell">
                <Link className="arrow-link arrow-link--small" to="/cv">
                    <FiPrinter aria-hidden="true" />
                    {copy.printCv}
                </Link>
                {contact.linkedIn && (
                    <a className="arrow-link arrow-link--small" href={externalUrl(contact.linkedIn)} target="_blank" rel="noreferrer">
                        LinkedIn
                        <FiArrowRight aria-hidden="true" />
                    </a>
                )}
                <p className="foot__muted">
                    © {new Date().getFullYear()} {header.name}
                </p>
                <p className="foot__hint">{copy.gridHint}</p>
            </div>
        </footer>
    );
}

export function CareerLedgers({ experiences, education, copy, lang }) {
    const current = experiences.find((item) => item.endYear === 'Present');
    return (
        <div className="career">
            {current && (
                <div className="career-now">
                    <p className="career-now__role">{pick(current.jobtitle, lang)}</p>
                    <p className="career-now__org">
                        {current.company} · {copy.since} {formatPeriodLabel(current.startYear, lang)}
                    </p>
                </div>
            )}
            {experiences.length > 0 && (
                <section className="ledger-block" aria-labelledby="ledger-experience">
                    <h2 className="section-title" id="ledger-experience">
                        {copy.experience}
                    </h2>
                    <table className="ledger">
                        <thead>
                            <tr>
                                <th scope="col">{copy.head.period}</th>
                                <th scope="col">{copy.head.role}</th>
                                <th scope="col">{copy.head.org}</th>
                            </tr>
                        </thead>
                        <tbody>
                            {experiences.map((item) => {
                                const isNow = item.endYear === 'Present';
                                return (
                                    <tr key={item.id} className={isNow ? 'is-now' : undefined}>
                                        <td>{isNow ? `${copy.since} ${formatPeriodLabel(item.startYear, lang)}` : period(item.startYear, item.endYear, lang, copy)}</td>
                                        <td>{pick(item.jobtitle, lang)}</td>
                                        <td>{item.company}</td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </section>
            )}
            {education.length > 0 && (
                <section className="ledger-block" aria-labelledby="ledger-education">
                    <h2 className="section-title" id="ledger-education">
                        {copy.education}
                    </h2>
                    <table className="ledger">
                        <thead>
                            <tr>
                                <th scope="col">{copy.head.period}</th>
                                <th scope="col">{copy.head.diploma}</th>
                                <th scope="col">{copy.head.school}</th>
                            </tr>
                        </thead>
                        <tbody>
                            {education.map((item) => {
                                const field = pick(item.field, lang);
                                const level = pick(item.level, lang);
                                return (
                                    <tr key={item.id}>
                                        <td>{period(item.startYear, item.endYear, lang, copy)}</td>
                                        <td>
                                            {pick(item.diploma, lang)}
                                            {field ? `, ${field}` : ''}
                                        </td>
                                        <td>
                                            {pick(item.institution, lang)}
                                            {level ? ` (${level})` : ''}
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </section>
            )}
        </div>
    );
}

// Steps of a case study, typed in the admin as one step per line.
export function flowSteps(project, lang) {
    return pick(project.flow, lang)
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter(Boolean);
}

// The schema of a case study: numbered steps along one ruled line.
export function FlowSchema({ project, copy, lang, limit }) {
    const all = flowSteps(project, lang);
    if (all.length < 2) return null;
    const flow = limit ? all.slice(0, limit) : all;
    const id = `flow-${project.slug || project.id}`;
    return (
        <section className="flow" aria-labelledby={id}>
            <h2 className="section-title" id={id}>
                {pick(project.flowTitle, lang) || copy.project.flow}
            </h2>
            <ol className="flow__steps" style={{ '--n': Math.min(flow.length, 7) }}>
                {flow.map((step, index) => (
                    <li className="flow__step" key={index} style={{ '--i': index }}>
                        <span className="flow__num">{String(index + 1).padStart(2, '0')}</span>
                        <span className="flow__text">{step}</span>
                    </li>
                ))}
            </ol>
            {limit && all.length > limit && <p className="flow__more">{copy.moreSteps(all.length - limit)}</p>}
        </section>
    );
}

export function projectLinks(project, copy) {
    return [
        project.demo && { href: externalUrl(project.demo), label: copy.project.demo },
        project.code && { href: externalUrl(project.code), label: copy.project.code },
    ].filter(Boolean);
}

// The project sheet, as a ruled table of facts: what a recruiter checks first.
export function ProjectFacts({ project, copy, lang, children }) {
    const status = project.status && copy.statuses[project.status];
    const proof = pick(project.proof, lang);
    const tags = Array.isArray(project.tags) ? project.tags : [];
    const rows = [
        pick(project.domain, lang) && [copy.project.domain, pick(project.domain, lang)],
        status && [copy.project.status, <span className={project.status === 'delivered' ? 'is-delivered' : undefined}>{status}</span>],
        proof && [copy.project.proof, <ProofText text={proof} />],
        tags.length > 0 && [copy.project.stack, tags.join(', ')],
    ].filter(Boolean);
    return (
        <aside className="facts" aria-label={copy.project.facts}>
            {rows.length > 0 && (
                <dl>
                    {rows.map(([term, value]) => (
                        <div key={term}>
                            <dt>{term}</dt>
                            <dd>{value}</dd>
                        </div>
                    ))}
                </dl>
            )}
            {children}
        </aside>
    );
}

const DETAIL_KEYS = ['problem', 'architecture', 'solution', 'difficulties', 'result'];

// A long paragraph (more than 70 words, at least three sentences) reads as a
// list of its sentences: the same words, in shorter units.
function sentences(text) {
    const words = text.split(/\s+/).length;
    const parts = text.split(/(?<=[.!?])\s+(?=[A-ZÀ-ÖØ-Ý])/u).filter(Boolean);
    return words > 70 && parts.length >= 3 ? parts : null;
}

function Paragraph({ text }) {
    const parts = sentences(text);
    if (!parts) return <p>{text}</p>;
    return (
        <ul className="story__list">
            {parts.map((part, i) => (
                <li key={i}>{part}</li>
            ))}
        </ul>
    );
}

// The case study: the story in parts, then the figures.
export function ProjectStory({ project, copy, lang }) {
    const figures = projectFigures(project);
    const details = DETAIL_KEYS.map((key) => ({ key, text: pick(project[key], lang) })).filter((part) => part.text);
    return (
        <div className="story">
            {pick(project.projectDesc, lang) && <p className="story__lede">{pick(project.projectDesc, lang)}</p>}
            {details.length === 0 && <p className="story__pending">{copy.project.pending}</p>}
            {details.map((part) => (
                <section key={part.key} className="story__part" id={`etude-${part.key}`}>
                    <h2 className="label">{copy.project[part.key]}</h2>
                    <Paragraph text={part.text} />
                </section>
            ))}
            {figures.length > 0 && (
                <div className="story__figures">
                    {figures.map((figure, index) => (
                        <figure key={`${figure.url}-${index}`}>
                            <img src={figure.url} alt={pick(figure.caption, lang) || project.projectName} loading="lazy" />
                            {pick(figure.caption, lang) && <figcaption>{pick(figure.caption, lang)}</figcaption>}
                        </figure>
                    ))}
                </div>
            )}
        </div>
    );
}
