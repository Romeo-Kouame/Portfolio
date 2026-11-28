import React, { useContext, useEffect, useRef, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { FiArrowUpRight, FiCheck, FiCopy, FiDownload, FiMenu, FiMoon, FiSun, FiX } from 'react-icons/fi';
import { FaEnvelope, FaFacebookF, FaGithub, FaInstagram, FaLinkedinIn, FaWhatsapp, FaYoutube } from 'react-icons/fa';

import { ThemeContext } from '../../../contexts/ThemeContext';
import { LanguageContext } from '../../../contexts/LanguageContext';
import { externalUrl } from '../../../utils/externalUrl';
import { formatPeriodLabel } from '../../../utils/formatPeriod';
import { pick, projectFigures, displayUrl, period } from '../content';
import { withTransition } from './transition';
import { track } from './track';

// Three doors only: what he built, where he comes from (with his stack),
// how to reach him (with every channel).
export const NAV = [
    { to: '/projets', key: 'projects' },
    { to: '/parcours', key: 'career' },
    { to: '/contact', key: 'contact' },
];

export function TopBar({ copy, name, resumeUrl }) {
    const { themeMode, toggleThemeMode } = useContext(ThemeContext);
    const { toggleLanguage } = useContext(LanguageContext);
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
    const themeLabel = night ? copy.themeToDawn : copy.themeToNight;
    // Dawn rises (or night falls) as a circle opening from the toggle itself.
    const onTheme = (e) => {
        const r = e.currentTarget.getBoundingClientRect();
        withTransition('theme', toggleThemeMode, { x: r.left + r.width / 2, y: r.top + r.height / 2 });
    };
    const onLanguage = () => withTransition('fade', toggleLanguage);

    // Preferences: one button for the other language, one for the theme.
    const prefs = (
        <>
            <button type="button" className="topbar__icon topbar__lang" lang={copy.langSwitch.lang} aria-label={copy.langSwitch.label} title={copy.langSwitch.label} onClick={onLanguage}>
                {copy.langSwitch.short}
            </button>
            <button type="button" className="topbar__icon" onClick={onTheme} aria-label={themeLabel} title={themeLabel}>
                {night ? <FiSun aria-hidden="true" /> : <FiMoon aria-hidden="true" />}
            </button>
        </>
    );

    return (
        <header className="topbar" ref={barRef}>
            <Link className="topbar__name" to="/">
                {name}
            </Link>
            <nav className="topbar__links" aria-label={copy.menu}>
                {NAV.map((item) => (
                    <NavLink key={item.to} to={item.to} activeClassName="is-active" className={item.key === 'contact' ? 'topbar__contact' : undefined}>
                        {copy.nav[item.key]}
                    </NavLink>
                ))}
            </nav>
            <div className="topbar__tools">
                <div className="topbar__prefs">{prefs}</div>
                {resumeUrl && (
                    <a
                        className="topbar__cv"
                        href={resumeUrl}
                        target="_blank"
                        rel="noreferrer"
                        download={copy.cvFile}
                        aria-label={copy.cv}
                        data-attract
                        onClick={() => track('cv_download', { from: 'topbar' })}
                    >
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
                {NAV.map((item) => (
                    <NavLink key={item.to} to={item.to} activeClassName="is-active" onClick={() => setOpen(false)}>
                        {copy.nav[item.key]}
                    </NavLink>
                ))}
                <div className="topbar__panel-prefs">{prefs}</div>
            </nav>
        </header>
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
            <a href={`mailto:${email}`}>{email}</a>
            <button type="button" className="copy-email__btn" onClick={onCopy} aria-label={copy.copyEmail} title={copy.copyEmail}>
                {done ? <FiCheck aria-hidden="true" /> : <FiCopy aria-hidden="true" />}
            </button>
            <span className="copy-email__status" role="status" aria-live="polite">
                {done ? copy.copied : ''}
            </span>
        </span>
    );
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

export function SocialIcons({ contact, label }) {
    const channels = socialChannels(contact).slice(0, 4);
    if (channels.length === 0) return null;
    return (
        <ul className="social-icons" aria-label={label}>
            {channels.map(({ key, label: name, href, Icon, external }) => (
                <li key={key}>
                    <a href={href} aria-label={name} title={name} {...(external ? { target: '_blank', rel: 'noreferrer' } : {})}>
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

// The footer is the last call: status, address, CV, then the way around.
export function SiteFooter({ copy, lang, header, contact, updated, lastProject }) {
    const status = pick(header.availabilityLabel, lang);
    return (
        <footer className="lagune-foot">
            <div className="lagune-foot__call">
                {status && (
                    <p className={`hero__status lagune-foot__status${header.availabilityStatus === 'busy' ? ' is-busy' : ''}`}>
                        <span className="hero__status-dot" aria-hidden="true" />
                        {status}
                    </p>
                )}
                <CopyEmail email={contact.email} copy={copy} className="lagune-foot__email" />
                {header.resumeUrl && (
                    <a className="ghost-link" href={header.resumeUrl} target="_blank" rel="noreferrer" download={copy.cvFile} onClick={() => track('cv_download', { from: 'footer' })}>
                        <FiDownload aria-hidden="true" />
                        {copy.cv}
                    </a>
                )}
            </div>
            <nav className="lagune-foot__nav" aria-label={copy.menu}>
                <Link to="/">{copy.nav.home}</Link>
                {NAV.map((item) => (
                    <Link key={item.to} to={item.to}>
                        {copy.nav[item.key]}
                    </Link>
                ))}
            </nav>
            <span>
                © {new Date().getFullYear()} {header.name}
            </span>
            {lastProject ? (
                <span>
                    {copy.lastProject} <Link to={`/projets/${lastProject.slug}`}>{lastProject.name}</Link>
                    {lastProject.label ? `, ${lastProject.label}` : ''}
                </span>
            ) : (
                updated && (
                    <span>
                        {copy.updated} <time dateTime={updated.iso}>{updated.label}</time>
                    </span>
                )
            )}
        </footer>
    );
}

// Line of light down the career column, filled as the section scrolls past;
// each row lights when the line reaches it.
export function CareerLine({ children }) {
    const ref = useRef(null);
    useEffect(() => {
        const el = ref.current;
        if (!el) return undefined;
        let frame = 0;
        const update = () => {
            frame = 0;
            const reach = window.innerHeight * 0.75;
            const rect = el.getBoundingClientRect();
            const rows = Array.from(el.querySelectorAll('tbody tr'));
            const tops = rows.map((row) => row.getBoundingClientRect().top);
            const progress = Math.min(1, Math.max(0, (reach - rect.top) / Math.max(1, rect.height)));
            el.style.setProperty('--fill', progress.toFixed(3));
            rows.forEach((row, i) => row.classList.toggle('is-reached', tops[i] < reach));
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
    const current = experiences.find((item) => item.endYear === 'Present');
    return (
        <CareerLine>
            {current && (
                <div className="career-now">
                    <span className="now">{copy.now}</span>
                    <p className="career-now__role">{pick(current.jobtitle, lang)}</p>
                    <p className="career-now__org">
                        {current.company} · {copy.since} {formatPeriodLabel(current.startYear, lang)}
                    </p>
                </div>
            )}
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

// Steps of a case study, typed in the admin as one step per line.
export function flowSteps(project, lang) {
    return pick(project.flow, lang)
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter(Boolean);
}

// The animated schema of a case study: numbered steps along a current.
export function FlowSchema({ project, copy, lang }) {
    const flow = flowSteps(project, lang);
    if (flow.length < 2) return null;
    const id = `flow-${project.slug || project.id}`;
    return (
        <section className="flow" aria-labelledby={id} data-calm>
            <h2 className="flow__title" id={id}>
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
                    {proof && (
                        <span className="proof">
                            <ProofText text={proof} />
                        </span>
                    )}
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
export function ProjectBody({ project, copy, lang, aside = null }) {
    const figures = projectFigures(project);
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
                                <section key={part.key} className="detail" id={`etude-${part.key}`}>
                                    <h2>{copy.project[part.key]}</h2>
                                    <p>{part.text}</p>
                                </section>
                            ))}
                        </div>
                    )}
                </div>

                {(pick(project.domain, lang) || tags.length > 0 || aside) && (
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
                    {aside}
                </aside>
                )}
            </div>

            <FlowSchema project={project} copy={copy} lang={lang} />

            {figures.length > 0 && (
                <div className="project__figures">
                    {figures.map((figure, index) => (
                        <figure className="figure" key={`${figure.url}-${index}`}>
                            <img src={figure.url} alt={pick(figure.caption, lang) || project.projectName} loading="lazy" />
                            {pick(figure.caption, lang) && <figcaption>{pick(figure.caption, lang)}</figcaption>}
                        </figure>
                    ))}
                </div>
            )}
        </>
    );
}
