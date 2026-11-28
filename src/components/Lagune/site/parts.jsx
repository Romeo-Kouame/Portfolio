import React, { useContext, useEffect, useRef, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { FiArrowUpRight, FiDownload, FiMenu, FiMoon, FiSun, FiX } from 'react-icons/fi';
import { FaEnvelope, FaFacebookF, FaGithub, FaInstagram, FaLinkedinIn, FaWhatsapp, FaYoutube } from 'react-icons/fa';

import { ThemeContext } from '../../../contexts/ThemeContext';
import { LanguageContext } from '../../../contexts/LanguageContext';
import { externalUrl } from '../../../utils/externalUrl';
import { formatPeriodLabel } from '../../../utils/formatPeriod';
import { pick, projectFigures, displayUrl, period } from '../content';

// Three doors only: what he built, where he comes from (with his stack),
// how to reach him (with every channel).
export const NAV = [
    { to: '/projets', key: 'projects' },
    { to: '/parcours', key: 'career' },
    { to: '/contact', key: 'contact' },
];

function initials(name) {
    return String(name || '')
        .split(/\s+/)
        .filter(Boolean)
        .map((part, index, parts) => (index === parts.length - 1 ? part : `${part[0]}.`))
        .join(' ');
}

export function TopBar({ copy, name, resumeUrl }) {
    const { themeMode, toggleThemeMode } = useContext(ThemeContext);
    const { language, toggleLanguage } = useContext(LanguageContext);
    const [open, setOpen] = useState(false);
    const barRef = useRef(null);
    const toggleRef = useRef(null);
    const wasOpen = useRef(false);

    // While the menu covers the screen the page underneath does not scroll;
    // on close, keyboard focus returns to the toggle that opened it.
    useEffect(() => {
        const root = document.documentElement;
        if (open) {
            root.classList.add('is-scroll-locked');
        } else {
            root.classList.remove('is-scroll-locked');
            if (wasOpen.current && toggleRef.current && barRef.current && barRef.current.contains(document.activeElement)) {
                toggleRef.current.focus();
            }
        }
        wasOpen.current = open;
        return () => root.classList.remove('is-scroll-locked');
    }, [open]);

    useEffect(() => {
        if (!open) return undefined;
        const onKey = (e) => e.key === 'Escape' && setOpen(false);
        const onPointer = (e) => barRef.current && !barRef.current.contains(e.target) && setOpen(false);
        document.addEventListener('keydown', onKey);
        document.addEventListener('pointerdown', onPointer);
        return () => {
            document.removeEventListener('keydown', onKey);
            document.removeEventListener('pointerdown', onPointer);
        };
    }, [open]);

    const night = themeMode !== 'light';
    const links = NAV.map((item) => (
        <NavLink key={item.to} to={item.to} activeClassName="is-active" onClick={() => setOpen(false)}>
            {copy.nav[item.key]}
        </NavLink>
    ));

    return (
        <header className="topbar" ref={barRef}>
            <Link className="topbar__name" to="/" data-magnetic="0.2">
                {initials(name)}
            </Link>
            <nav className="topbar__links" aria-label={copy.menu}>
                {links}
            </nav>
            <div className="topbar__tools">
                <div className="topbar__lang" role="group" aria-label={copy.langLabel}>
                    <button type="button" aria-pressed={language === 'fr'} onClick={() => language !== 'fr' && toggleLanguage()} lang="fr">
                        FR
                    </button>
                    <button type="button" aria-pressed={language === 'en'} onClick={() => language !== 'en' && toggleLanguage()} lang="en">
                        EN
                    </button>
                </div>
                <button
                    type="button"
                    className="topbar__icon"
                    onClick={toggleThemeMode}
                    aria-label={night ? copy.themeToDawn : copy.themeToNight}
                    title={night ? copy.themeToDawn : copy.themeToNight}
                >
                    {night ? <FiSun aria-hidden="true" /> : <FiMoon aria-hidden="true" />}
                </button>
                {resumeUrl && (
                    <a className="topbar__cv" href={resumeUrl} target="_blank" rel="noreferrer" download aria-label={copy.cv} data-magnetic="0.25">
                        <FiDownload aria-hidden="true" />
                        <span>{copy.cvShort}</span>
                    </a>
                )}
                <button
                    ref={toggleRef}
                    type="button"
                    className="topbar__icon topbar__menu"
                    aria-expanded={open}
                    aria-controls="lagune-menu"
                    aria-label={copy.menu}
                    onClick={() => setOpen((v) => !v)}
                >
                    {open ? <FiX aria-hidden="true" /> : <FiMenu aria-hidden="true" />}
                </button>
            </div>
            <nav id="lagune-menu" className="topbar__panel" hidden={!open} aria-label={copy.menu}>
                <NavLink exact to="/" activeClassName="is-active" onClick={() => setOpen(false)}>
                    {copy.nav.home}
                </NavLink>
                {links}
            </nav>
        </header>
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

export function SocialIcons({ contact, label }) {
    const channels = socialChannels(contact).slice(0, 4);
    if (channels.length === 0) return null;
    return (
        <ul className="social-icons" aria-label={label}>
            {channels.map(({ key, label: name, href, Icon, external }) => (
                <li key={key}>
                    <a href={href} aria-label={name} title={name} data-magnetic="0.35" {...(external ? { target: '_blank', rel: 'noreferrer' } : {})}>
                        <Icon aria-hidden="true" />
                    </a>
                </li>
            ))}
        </ul>
    );
}

export function Ticker({ items }) {
    const run = items.map((item, index) => (
        <span className="ticker__item" key={index}>
            {item}
        </span>
    ));
    return (
        <div className="ticker" aria-hidden="true">
            <div className="ticker__track">
                <span className="ticker__run">{run}</span>
                <span className="ticker__run">{run}</span>
            </div>
        </div>
    );
}

export function Wake() {
    return (
        <svg className="wake" viewBox="0 0 400 24" preserveAspectRatio="none" aria-hidden="true" focusable="false">
            <path d="M2 18 C 70 4, 120 4, 180 13 S 300 22, 398 6" pathLength="1" />
        </svg>
    );
}

export function SiteFooter({ copy, name, updated }) {
    return (
        <footer className="lagune-foot">
            <nav className="lagune-foot__nav" aria-label={copy.menu}>
                <Link to="/">{copy.nav.home}</Link>
                {NAV.map((item) => (
                    <Link key={item.to} to={item.to}>
                        {copy.nav[item.key]}
                    </Link>
                ))}
            </nav>
            <span>
                © {new Date().getFullYear()} {name}
            </span>
            {updated && (
                <span>
                    {copy.updated} <time dateTime={updated.iso}>{updated.label}</time>
                </span>
            )}
        </footer>
    );
}

// Line of light down the career column, filled as the section scrolls past.
export function CareerLine({ children }) {
    const ref = useRef(null);
    useEffect(() => {
        const el = ref.current;
        if (!el) return undefined;
        let frame = 0;
        const update = () => {
            frame = 0;
            const rect = el.getBoundingClientRect();
            const progress = Math.min(1, Math.max(0, (window.innerHeight * 0.75 - rect.top) / Math.max(1, rect.height)));
            el.style.setProperty('--fill', progress.toFixed(3));
        };
        const onScroll = () => {
            if (!frame) frame = requestAnimationFrame(update);
        };
        update();
        window.addEventListener('scroll', onScroll, { passive: true });
        window.addEventListener('resize', onScroll);
        return () => {
            cancelAnimationFrame(frame);
            window.removeEventListener('scroll', onScroll);
            window.removeEventListener('resize', onScroll);
        };
    }, []);
    return (
        <div className="career" ref={ref} data-calm>
            {children}
        </div>
    );
}

export function CareerLedgers({ experiences, education, copy, lang }) {
    return (
        <CareerLine>
            {experiences.length > 0 && (
                <>
                    <h2 className="band__sub">{copy.experience}</h2>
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
                                        <td>
                                            {isNow ? (
                                                <>
                                                    <span className="now">{copy.now}</span>
                                                    {copy.since} {formatPeriodLabel(item.startYear, lang)}
                                                </>
                                            ) : (
                                                period(item.startYear, item.endYear, lang, copy)
                                            )}
                                        </td>
                                        <td>{pick(item.jobtitle, lang)}</td>
                                        <td>{item.company}</td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </>
            )}
            {education.length > 0 && (
                <>
                    <h2 className="band__sub">{copy.education}</h2>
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
                </>
            )}
        </CareerLine>
    );
}

const DETAIL_KEYS = ['problem', 'architecture', 'solution', 'difficulties', 'result'];

export function projectLinks(project, copy) {
    return [
        project.demo && { href: externalUrl(project.demo), label: copy.project.demo },
        project.code && { href: externalUrl(project.code), label: copy.project.code },
    ].filter(Boolean);
}

// Under the case-study title: the verifiable facts first, then the way to
// check them yourself (demo, source code).
export function ProjectProof({ project, copy, lang }) {
    const status = project.status && copy.statuses[project.status];
    const proof = pick(project.proof, lang);
    const links = projectLinks(project, copy);
    if (!status && !proof && links.length === 0) return null;
    return (
        <div className="project__proof" data-calm>
            {(status || proof) && (
                <p className="project__evidence">
                    {status && <span className={project.status === 'delivered' ? 'is-delivered' : undefined}>{status}</span>}
                    {proof && <span>{proof}</span>}
                </p>
            )}
            {links.length > 0 && (
                <div className="project__actions">
                    {links.map((link) => (
                        <a key={link.label} className="ghost-link" href={link.href} target="_blank" rel="noreferrer">
                            {link.label}
                            <FiArrowUpRight aria-hidden="true" />
                        </a>
                    ))}
                </div>
            )}
        </div>
    );
}

// The case study: story with margin notes (the project sheet), then figures.
export function ProjectBody({ project, copy, lang }) {
    const figures = projectFigures(project);
    // The flow is typed in the admin as one step per line.
    const flow = pick(project.flow, lang)
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter(Boolean);
    const details = DETAIL_KEYS.map((key) => ({ key, text: pick(project[key], lang) })).filter((part) => part.text);
    const tags = Array.isArray(project.tags) ? project.tags : [];

    return (
        <>
            <div className="project__body">
                <div className="project__story" data-calm>
                    {pick(project.projectDesc, lang) && <p className="project__lede">{pick(project.projectDesc, lang)}</p>}
                    {details.length === 0 && <p className="project__pending">{copy.project.pending}</p>}
                    {details.length > 0 && (
                        <div className="project__details">
                            {details.map((part) => (
                                <section key={part.key} className="detail">
                                    <h2>{copy.project[part.key]}</h2>
                                    <p>{part.text}</p>
                                </section>
                            ))}
                        </div>
                    )}
                </div>

                {(pick(project.domain, lang) || tags.length > 0) && (
                <aside className="project__notes" aria-label={copy.project.facts} data-calm>
                    <dl>
                        {pick(project.domain, lang) && (
                            <>
                                <dt>{copy.project.domain}</dt>
                                <dd>{pick(project.domain, lang)}</dd>
                            </>
                        )}
                        {tags.length > 0 && (
                            <>
                                <dt>{copy.project.stack}</dt>
                                <dd>{tags.join(', ')}</dd>
                            </>
                        )}
                    </dl>
                </aside>
                )}
            </div>

            {flow.length > 1 && (
                <section className="flow" aria-labelledby={`flow-${project.slug || project.id}`} data-calm>
                    <h2 className="flow__title" id={`flow-${project.slug || project.id}`}>
                        {pick(project.flowTitle, lang) || copy.project.flow}
                    </h2>
                    <ol className="flow__steps" data-ignite>
                        {flow.map((step, index) => (
                            <li className="flow__step" key={index} style={{ '--i': index }}>
                                <span className="flow__node" aria-hidden="true" />
                                <span className="flow__num">{String(index + 1).padStart(2, '0')}</span>
                                <span className="flow__text">{step}</span>
                            </li>
                        ))}
                    </ol>
                </section>
            )}

            {figures.length > 0 && (
                <div className="project__figures">
                    {figures.map((figure, index) => (
                        <figure className="figure" key={`${figure.url}-${index}`} data-speed="-0.04">
                            <img src={figure.url} alt={pick(figure.caption, lang) || project.projectName} loading="lazy" />
                            {pick(figure.caption, lang) && <figcaption>{pick(figure.caption, lang)}</figcaption>}
                        </figure>
                    ))}
                </div>
            )}
        </>
    );
}
