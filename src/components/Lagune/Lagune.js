import React, { useContext, useEffect, useMemo, useRef, useState } from 'react';
import { FiArrowRight, FiDownload, FiMenu, FiMoon, FiSun, FiX } from 'react-icons/fi';

import './Lagune.css';
import { ThemeContext } from '../../contexts/ThemeContext';
import { LanguageContext } from '../../contexts/LanguageContext';
import { useSectionData } from '../../hooks/useSectionData';
import { externalUrl } from '../../utils/externalUrl';
import { formatPeriodLabel } from '../../utils/formatPeriod';
import { headerData as headerFallback } from '../../data/headerData';
import { projectsData as projectsFallback } from '../../data/projectsData';
import { experienceData as experienceFallback } from '../../data/experienceData';
import { educationData as educationFallback } from '../../data/educationData';
import { skillsData as skillsFallback } from '../../data/skillsData';
import { languagesData as languagesFallback } from '../../data/languagesData';
import { contactInfoData as contactFallback } from '../../data/contactInfoData';
import { getLanguageLevelLabel } from '../../data/languageLevels';
import { laguneCopy } from './laguneCopy';
import { pick, projectFigures, displayUrl, period, useLastUpdate, useActiveSection, useIgnite } from './content';
import PlanktonField from './PlanktonField';
import ContactForm from './ContactForm';

const MAX_FEATURED = 4;
const SKILL_ORDER = ['backend', 'frontend', 'database', 'devops', 'design', 'other'];
const DETAIL_KEYS = ['problem', 'architecture', 'solution', 'difficulties', 'result'];

function initials(name) {
    return name
        .split(/\s+/)
        .filter(Boolean)
        .map((part, index, parts) => (index === parts.length - 1 ? part : `${part[0]}.`))
        .join(' ');
}

function TopBar({ copy, name, resumeUrl, links, active }) {
    const { themeMode, toggleThemeMode } = useContext(ThemeContext);
    const { language, toggleLanguage } = useContext(LanguageContext);
    const [open, setOpen] = useState(false);
    const barRef = useRef(null);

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

    return (
        <header className="topbar" ref={barRef}>
            <a className="topbar__name" href="#accueil">
                {initials(name)}
            </a>
            <nav className="topbar__links" aria-label={copy.menu}>
                {links.map((link) => (
                    <a key={link.id} href={`#${link.id}`} aria-current={active === link.id ? 'true' : undefined}>
                        {link.label}
                    </a>
                ))}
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
                    <a className="topbar__cv" href={resumeUrl} target="_blank" rel="noreferrer" download aria-label={copy.cv}>
                        <FiDownload aria-hidden="true" />
                        <span>{copy.cvShort}</span>
                    </a>
                )}
                <button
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
                {links.map((link) => (
                    <a key={link.id} href={`#${link.id}`} onClick={() => setOpen(false)} aria-current={active === link.id ? 'true' : undefined}>
                        {link.label}
                    </a>
                ))}
            </nav>
        </header>
    );
}

// Keeps a short label's last two words together ("paiement mobile money").
function bindLast(text) {
    return String(text || '').replace(/ (S+)$/, ' $1');
}

function Ticker({ items }) {
    // Two identical runs; every item carries its own trailing gap, so the
    // loop seam spaces exactly like the rest of the band.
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

function Hero({ header, featured, copy, lang }) {
    return (
        <section className="hero" id="accueil" aria-labelledby="hero-name">
            <div className="hero__calm">
                <div className="hero__id" data-calm>
                    {header.photoUrl && <img className="hero__photo" src={header.photoUrl} alt="" width="56" height="70" />}
                    {pick(header.availabilityLabel, lang) && <p className="hero__status">{pick(header.availabilityLabel, lang)}</p>}
                </div>
                <h1 id="hero-name" className="hero__name" data-calm>
                    {header.name}
                </h1>
                <p className="hero__role" data-calm>{pick(header.title, lang)}</p>
                <div className="hero__actions" data-calm>
                    {header.resumeUrl && (
                        <a className="glow-cta" href={header.resumeUrl} target="_blank" rel="noreferrer" download>
                            <FiDownload aria-hidden="true" />
                            {copy.cv}
                        </a>
                    )}
                    <a className="ghost-link" href="#contact">
                        {copy.writeMe}
                        <FiArrowRight aria-hidden="true" />
                    </a>
                </div>
                <p className="hero__hint">{copy.hint}</p>
            </div>

            {featured.length > 0 && (
                <nav className="currents" aria-label={copy.currents} data-calm>
                    <ol>
                        {featured.map((project, index) => {
                            const status = project.status && copy.statuses[project.status];
                            const proof = pick(project.proof, lang);
                            const evidence = [status, proof].filter(Boolean).join(' · ');
                            return (
                                <li key={project.id} style={{ '--i': index }}>
                                    <a className="current" href={`#p-${project.id}`}>
                                        <span className="current__name">{project.projectName.split(' — ')[0]}</span>
                                        <span className="current__facts">{bindLast(pick(project.domain, lang))}</span>
                                        {evidence && <span className="current__evidence">{evidence}</span>}
                                    </a>
                                </li>
                            );
                        })}
                    </ol>
                </nav>
            )}
            <Ticker items={copy.ticker} />
        </section>
    );
}

function Wake() {
    return (
        <svg className="wake" viewBox="0 0 400 24" preserveAspectRatio="none" aria-hidden="true" focusable="false">
            <path d="M2 18 C 70 4, 120 4, 180 13 S 300 22, 398 6" pathLength="1" />
        </svg>
    );
}

function ProjectArticle({ project, copy, lang }) {
    const figures = projectFigures(project);
    const details = DETAIL_KEYS.map((key) => ({ key, text: pick(project[key], lang) })).filter((part) => part.text);
    const tags = Array.isArray(project.tags) ? project.tags : [];
    const status = project.status && copy.statuses[project.status];
    const proof = pick(project.proof, lang);
    const links = [
        project.code && { href: externalUrl(project.code), label: copy.project.code },
        project.demo && { href: externalUrl(project.demo), label: copy.project.demo },
    ].filter(Boolean);

    return (
        <article className="project" id={`p-${project.id}`} aria-labelledby={`p-${project.id}-title`}>
            <header className="project__head" data-ignite>
                <h3 id={`p-${project.id}-title`} className="project__title">
                    {project.projectName}
                </h3>
                <Wake />
            </header>

            <div className="project__body">
                <div className="project__story" data-calm>
                    {pick(project.projectDesc, lang) && <p className="project__lede">{pick(project.projectDesc, lang)}</p>}
                    {details.length === 0 && <p className="project__pending">{copy.project.pending}</p>}
                    {details.length > 0 && (
                        <div className="project__details">
                            {details.map((part) => (
                                <section key={part.key} className="detail">
                                    <h4>{copy.project[part.key]}</h4>
                                    <p>{part.text}</p>
                                </section>
                            ))}
                        </div>
                    )}
                </div>

                <aside className="project__notes" aria-label={copy.project.facts} data-calm>
                    <dl>
                        {pick(project.domain, lang) && (
                            <>
                                <dt>{copy.project.domain}</dt>
                                <dd>{pick(project.domain, lang)}</dd>
                            </>
                        )}
                        {status && (
                            <>
                                <dt>{copy.project.status}</dt>
                                <dd className={project.status === 'delivered' ? 'is-delivered' : undefined}>{status}</dd>
                            </>
                        )}
                        {proof && (
                            <>
                                <dt>{copy.project.proof}</dt>
                                <dd>{proof}</dd>
                            </>
                        )}
                        {tags.length > 0 && (
                            <>
                                <dt>{copy.project.stack}</dt>
                                <dd>{tags.join(', ')}</dd>
                            </>
                        )}
                        {links.length > 0 && (
                            <>
                                <dt>{copy.project.links}</dt>
                                <dd className="project__links">
                                    {links.map((link) => (
                                        <a key={link.label} href={link.href} target="_blank" rel="noreferrer">
                                            {link.label}
                                        </a>
                                    ))}
                                </dd>
                            </>
                        )}
                    </dl>
                </aside>
            </div>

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
        </article>
    );
}

function CareerLine({ children }) {
    // A line of light down the left edge, filled as the section scrolls past.
    const ref = useRef(null);
    useEffect(() => {
        const el = ref.current;
        if (!el) return undefined;
        let frame = 0;
        const update = () => {
            frame = 0;
            const rect = el.getBoundingClientRect();
            const vh = window.innerHeight;
            const progress = Math.min(1, Math.max(0, (vh * 0.75 - rect.top) / Math.max(1, rect.height)));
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

export default function Lagune() {
    const { themeMode } = useContext(ThemeContext);
    const { language } = useContext(LanguageContext);
    const lang = language === 'en' ? 'en' : 'fr';
    const copy = laguneCopy[lang];

    const header = useSectionData('header', headerFallback);
    const projectsRaw = useSectionData('projects', projectsFallback);
    const experiences = useSectionData('experiences', experienceFallback) || [];
    const education = useSectionData('education', educationFallback) || [];
    const skills = useSectionData('skills', skillsFallback) || [];
    const languages = useSectionData('languages', languagesFallback) || [];
    const contact = useSectionData('contactInfo', contactFallback) || {};
    const updated = useLastUpdate(lang);

    const { featured, others } = useMemo(() => {
        const projects = Array.isArray(projectsRaw) ? projectsRaw : [];
        const flagged = projects.filter((p) => p.featured);
        const lead = (flagged.length > 0 ? flagged : projects).slice(0, MAX_FEATURED);
        const leadIds = new Set(lead.map((p) => p.id));
        return { featured: lead, others: projects.filter((p) => !leadIds.has(p.id)) };
    }, [projectsRaw]);

    const links = [
        { id: 'projets', label: copy.nav.projects },
        { id: 'parcours', label: copy.nav.career },
        { id: 'competences', label: copy.nav.skills },
        { id: 'contact', label: copy.nav.contact },
    ];
    const active = useActiveSection(['accueil', ...links.map((l) => l.id)]);
    useIgnite([featured.length, lang]);

    const skillGroups = SKILL_ORDER.map((category) => ({
        category,
        names: skills.filter((s) => (s.category || 'other') === category).map((s) => s.name),
    })).filter((group) => group.names.length > 0);
    const spoken = languages
        .map((item) => {
            const label = pick(item.name, lang);
            const level = item.level ? getLanguageLevelLabel(item.level, lang) : '';
            return label ? (level ? `${label} (${level})` : label) : '';
        })
        .filter(Boolean);

    const channels = [
        contact.email && { key: 'email', href: `mailto:${contact.email}`, text: contact.email },
        contact.phone && { key: 'phone', href: `tel:${String(contact.phone).replace(/\s+/g, '')}`, text: contact.phone },
        contact.linkedIn && { key: 'linkedIn', href: externalUrl(contact.linkedIn), text: displayUrl(contact.linkedIn), external: true },
        contact.github && { key: 'github', href: externalUrl(contact.github), text: displayUrl(contact.github), external: true },
        contact.whatsapp && { key: 'whatsapp', href: externalUrl(contact.whatsapp), text: contact.phone || 'WhatsApp', external: true },
    ].filter(Boolean);

    useEffect(() => {
        document.documentElement.lang = lang;
    }, [lang]);

    // Shared links such as /#parcours: the browser looks for the anchor before
    // React has rendered, so scroll once the sections exist.
    useEffect(() => {
        const id = decodeURIComponent(window.location.hash.slice(1));
        if (!id) return;
        const target = document.getElementById(id);
        if (target) target.scrollIntoView();
    }, []);

    const theme = themeMode === 'light' ? 'dawn' : 'night';

    return (
        <div className="lagune" data-theme={theme}>
            <a className="lagune-skip" href="#contenu">
                {copy.skip}
            </a>
            <PlanktonField theme={theme} />
            <TopBar copy={copy} name={header.name || ''} resumeUrl={header.resumeUrl} links={links} active={active} />

            <main id="contenu">
                <Hero header={header} featured={featured} copy={copy} lang={lang} />

                {featured.length > 0 && (
                    <section className="band" id="projets" aria-labelledby="projets-title">
                        <h2 id="projets-title" className="band__title" data-ignite>
                            {copy.featured}
                        </h2>
                        {featured.map((project) => (
                            <ProjectArticle key={project.id} project={project} copy={copy} lang={lang} />
                        ))}

                        {others.length > 0 && (
                            <div className="others" id="autres-projets" data-calm>
                                <h3 className="others__title">{copy.others}</h3>
                                <ul>
                                    {others.map((project) => (
                                        <li key={project.id} className="other">
                                            <span className="other__name">{project.projectName}</span>
                                            <span className="other__domain">{pick(project.domain, lang)}</span>
                                            <span className="other__desc">{pick(project.projectDesc, lang)}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}
                    </section>
                )}

                {(experiences.length > 0 || education.length > 0) && (
                    <section className="band" id="parcours" aria-labelledby="parcours-title">
                        <h2 id="parcours-title" className="band__title" data-ignite>
                            {copy.career}
                        </h2>
                        <CareerLine>
                            {experiences.length > 0 && (
                                <>
                                    <h3 className="band__sub">{copy.experience}</h3>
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
                                    <h3 className="band__sub">{copy.education}</h3>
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
                    </section>
                )}

                {skillGroups.length > 0 && (
                    <section className="band" id="competences" aria-labelledby="competences-title">
                        <h2 id="competences-title" className="band__title" data-ignite>
                            {copy.skills}
                        </h2>
                        <dl className="skills" data-calm>
                            {skillGroups.map((group) => (
                                <div className="skills__row" key={group.category}>
                                    <dt>{copy.skillGroups[group.category]}</dt>
                                    <dd>
                                        {group.names.map((n) => (
                                            <span key={n}>{n}</span>
                                        ))}
                                    </dd>
                                </div>
                            ))}
                            {spoken.length > 0 && (
                                <div className="skills__row">
                                    <dt>{copy.skillGroups.languages}</dt>
                                    <dd>
                                        {spoken.map((n) => (
                                            <span key={n}>{n}</span>
                                        ))}
                                    </dd>
                                </div>
                            )}
                        </dl>
                    </section>
                )}

                <section className="band band--contact" id="contact" aria-labelledby="contact-title">
                    <h2 id="contact-title" className="closing" data-ignite>
                        {copy.closing}
                    </h2>
                    <p className="contact__lede">{copy.contactLede}</p>
                    {header.resumeUrl && (
                        <a className="glow-cta glow-cta--big" href={header.resumeUrl} target="_blank" rel="noreferrer" download>
                            <FiDownload aria-hidden="true" />
                            {copy.cv}
                        </a>
                    )}
                    <div className="contact" data-calm>
                        <ContactForm copy={copy.form} />
                        <dl className="channels">
                            {channels.map((channel) => (
                                <div key={channel.key}>
                                    <dt>{copy.channels[channel.key]}</dt>
                                    <dd>
                                        <a href={channel.href} {...(channel.external ? { target: '_blank', rel: 'noreferrer' } : {})}>
                                            {channel.text}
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
                </section>
            </main>

            <footer className="lagune-foot">
                <span>
                    © {new Date().getFullYear()} {header.name}
                </span>
                {updated && (
                    <span>
                        {copy.updated} <time dateTime={updated.iso}>{updated.label}</time>
                    </span>
                )}
            </footer>
        </div>
    );
}
