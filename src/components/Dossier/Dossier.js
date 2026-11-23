import React, { useContext, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { FiChevronDown, FiDownload, FiMoon, FiSun } from 'react-icons/fi';

import './Dossier.css';
import { ThemeContext } from '../../contexts/ThemeContext';
import { LanguageContext } from '../../contexts/LanguageContext';
import { useSectionData } from '../../hooks/useSectionData';
import { formatPeriodLabel } from '../../utils/formatPeriod';
import { externalUrl } from '../../utils/externalUrl';
import { headerData as headerFallback } from '../../data/headerData';
import { projectsData as projectsFallback } from '../../data/projectsData';
import { experienceData as experienceFallback } from '../../data/experienceData';
import { educationData as educationFallback } from '../../data/educationData';
import { skillsData as skillsFallback } from '../../data/skillsData';
import { languagesData as languagesFallback } from '../../data/languagesData';
import { contactInfoData as contactFallback } from '../../data/contactInfoData';
import { getLanguageLevelLabel } from '../../data/languageLevels';
import { dossierCopy } from './dossierCopy';
import ContactForm from './ContactForm';
import buildInfo from '../../buildInfo.json';

const MAX_FEATURED = 4;
const SKILL_ORDER = ['backend', 'frontend', 'database', 'devops', 'design', 'other'];

// Bilingual values are stored as { fr, en }; older entries may be plain strings.
function pick(value, lang) {
    if (!value) return '';
    if (typeof value === 'string') return value;
    return value[lang] || value.fr || value.en || '';
}

// Images bundled with the original template are generic illustrations, not
// screenshots of the project, so they never appear as a project figure.
function isRealImage(url) {
    return Boolean(url) && !String(url).includes('/static/media/');
}

function displayUrl(url) {
    return String(url)
        .trim()
        .replace(/^https?:\/\//i, '')
        .replace(/^www\./i, '')
        .replace(/\/+$/, '');
}

function projectFigures(project) {
    const gallery = Array.isArray(project.images) ? project.images.filter((img) => img && img.url) : [];
    if (gallery.length > 0) return gallery;
    return isRealImage(project.imageUrl) ? [{ url: project.imageUrl }] : [];
}

function period(start, end, lang, copy) {
    const from = formatPeriodLabel(start, lang);
    const to = end === 'Present' ? copy.present : formatPeriodLabel(end, lang);
    if (from && to) return `${from} – ${to}`;
    return from || to;
}

function useActiveSection(ids) {
    const [active, setActive] = useState(ids[0]);
    const key = ids.join('|');

    useEffect(() => {
        if (typeof IntersectionObserver === 'undefined') return undefined;
        const elements = ids.map((id) => document.getElementById(id)).filter(Boolean);
        if (elements.length === 0) return undefined;
        const visible = new Map();
        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => visible.set(entry.target.id, entry.isIntersecting));
                const first = ids.find((id) => visible.get(id));
                if (first) setActive(first);
            },
            { rootMargin: '-30% 0px -60% 0px' }
        );
        elements.forEach((el) => observer.observe(el));
        return () => observer.disconnect();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [key]);

    return active;
}

// "Mise à jour" of the document: the last time the content was saved from the
// admin (reported by the API), else the date this version of the site was built.
function useLastUpdate(lang) {
    const [contentDate, setContentDate] = useState(null);

    useEffect(() => {
        let cancelled = false;
        fetch('/api/content/updated')
            .then((res) => (res.ok ? res.json() : null))
            .then((json) => {
                if (!cancelled && json && json.updatedAt) setContentDate(json.updatedAt);
            })
            .catch(() => {});
        return () => {
            cancelled = true;
        };
    }, []);

    const iso = contentDate || buildInfo.builtAt;
    const date = iso ? new Date(iso) : null;
    if (!date || Number.isNaN(date.getTime())) return null;
    return {
        iso: date.toISOString(),
        label: date.toLocaleDateString(lang === 'en' ? 'en-GB' : 'fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }),
    };
}

function DocBar({ copy, name, resumeUrl, currentLabel, entries, active }) {
    const { themeMode, toggleThemeMode } = useContext(ThemeContext);
    const { language, toggleLanguage } = useContext(LanguageContext);
    const [open, setOpen] = useState(false);
    const barRef = useRef(null);

    // Inline disclosure of the sections for screens without the margin index.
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

    return (
        <header className="doc-bar" ref={barRef}>
            <a className="doc-bar__ref" href="#resume">
                {name} — {copy.docRef}
            </a>
            <button
                type="button"
                className="doc-bar__current"
                aria-expanded={open}
                aria-controls="doc-sections"
                onClick={() => setOpen((v) => !v)}
            >
                <span className="visually-hidden">{copy.sections} : </span>
                <span className="doc-bar__current-label">{currentLabel}</span>
                <FiChevronDown aria-hidden="true" />
            </button>
            <nav id="doc-sections" className="doc-bar__sections" hidden={!open} aria-label={copy.sections}>
                <ol>
                    {entries.map((entry) => (
                        <li key={entry.id}>
                            <a href={`#${entry.id}`} aria-current={active === entry.id ? 'true' : undefined} onClick={() => setOpen(false)}>
                                <span className="num">§{entry.num}</span>
                                <span>{entry.short || entry.title}</span>
                            </a>
                        </li>
                    ))}
                </ol>
                {resumeUrl && (
                    <a className="doc-bar__sections-annex" href={resumeUrl} target="_blank" rel="noreferrer" download>
                        <span className="num">A</span>
                        <span>{copy.annex} · CV</span>
                    </a>
                )}
            </nav>
            <div className="doc-bar__tools">
                <div className="doc-bar__lang" role="group" aria-label={copy.langLabel}>
                    <button type="button" aria-pressed={language === 'fr'} onClick={() => language !== 'fr' && toggleLanguage()} lang="fr">
                        FR
                    </button>
                    <button type="button" aria-pressed={language === 'en'} onClick={() => language !== 'en' && toggleLanguage()} lang="en">
                        EN
                    </button>
                </div>
                <button
                    type="button"
                    className="doc-bar__icon"
                    onClick={toggleThemeMode}
                    aria-label={themeMode === 'dark' ? copy.themeToLight : copy.themeToDark}
                    title={themeMode === 'dark' ? copy.themeToLight : copy.themeToDark}
                >
                    {themeMode === 'dark' ? <FiSun aria-hidden="true" /> : <FiMoon aria-hidden="true" />}
                </button>
                {resumeUrl && (
                    <a className="doc-cv" href={resumeUrl} target="_blank" rel="noreferrer" download aria-label={copy.cv}>
                        <FiDownload aria-hidden="true" />
                        <span>{copy.cvShort}</span>
                    </a>
                )}
            </div>
        </header>
    );
}

function MarginIndex({ entries, active, copy, resumeUrl }) {
    const listRef = useRef(null);
    const [marker, setMarker] = useState({ top: 0, height: 0 });

    useLayoutEffect(() => {
        const list = listRef.current;
        if (!list) return;
        const link = list.querySelector(`a[href="#${active}"]`);
        if (link) setMarker({ top: link.offsetTop, height: link.offsetHeight });
    }, [active, entries]);

    return (
        <nav className="margin-index" aria-label={copy.sections}>
            <div className="margin-index__list" ref={listRef}>
                <span
                    className="margin-index__marker"
                    aria-hidden="true"
                    style={{ transform: `translateY(${marker.top}px)`, height: marker.height }}
                />
                <ol>
                    {entries.map((entry) => (
                        <li key={entry.id}>
                            <a href={`#${entry.id}`} aria-current={active === entry.id ? 'true' : undefined}>
                                <span className="num">§{entry.num}</span>
                                <span>{entry.short || entry.title}</span>
                            </a>
                        </li>
                    ))}
                </ol>
            </div>
            {resumeUrl && (
                <a className="margin-index__annex" href={resumeUrl} target="_blank" rel="noreferrer" download>
                    <span>A</span>
                    <span>{copy.annex} · CV</span>
                </a>
            )}
        </nav>
    );
}

function SectionHeading({ num, children }) {
    return (
        <h2>
            <span className="num">§{num}</span>
            <span>{children}</span>
        </h2>
    );
}

function Cover({ header, contact, featured, numbering, copy, lang, updated }) {
    return (
        <section className="cover" id="resume" aria-labelledby="doc-title">
            <div className="cover__control">
                {header.photoUrl && (
                    <img className="cover__photo" src={header.photoUrl} alt={header.name} width="104" height="130" />
                )}
                <div>
                    <h1 id="doc-title">{header.name}</h1>
                    <dl className="cover__meta">
                        <dt>{copy.meta.role}</dt>
                        <dd>{pick(header.title, lang)}</dd>
                        {pick(contact.address, lang) && (
                            <>
                                <dt>{copy.meta.location}</dt>
                                <dd>{pick(contact.address, lang)}</dd>
                            </>
                        )}
                        {pick(header.availabilityLabel, lang) && (
                            <>
                                <dt>{copy.meta.status}</dt>
                                <dd>{pick(header.availabilityLabel, lang)}</dd>
                            </>
                        )}
                        {contact.email && (
                            <>
                                <dt>{copy.meta.contact}</dt>
                                <dd><a href={`mailto:${contact.email}`}>{contact.email}</a></dd>
                            </>
                        )}
                        {updated && (
                            <>
                                <dt>{copy.meta.updated}</dt>
                                <dd>
                                    <time dateTime={updated.iso}>{updated.label}</time>
                                </dd>
                            </>
                        )}
                    </dl>
                </div>
            </div>

            {pick(header.description, lang) && <p className="cover__abstract">{pick(header.description, lang)}</p>}

            {featured.length > 0 && (
                <div className="toc" role="navigation" aria-label={copy.tocHead}>
                    <p className="toc__head">{copy.tocHead}</p>
                    <ol>
                        {featured.map((project) => {
                            const domain = pick(project.domain, lang);
                            const status = project.status && copy.statuses[project.status];
                            const proof = pick(project.proof, lang);
                            const evidence = [status, proof].filter(Boolean).join(' · ');
                            return (
                                <li key={project.id}>
                                    <a className="toc__row" href={`#p-${project.id}`}>
                                        <span className="num">§{numbering[`p-${project.id}`]}</span>
                                        <span className="toc__name">{project.projectName}</span>
                                        <span className="toc__facts">
                                            {domain}
                                            {domain && evidence ? ' ' : ''}
                                            {evidence && (
                                                <span className={`toc__evidence${project.status === 'delivered' ? ' is-delivered' : ''}`}>
                                                    {domain ? `· ${evidence}` : evidence}
                                                </span>
                                            )}
                                        </span>
                                    </a>
                                </li>
                            );
                        })}
                    </ol>
                </div>
            )}

            <div className="cover__actions">
                {header.resumeUrl && (
                    <a className="doc-cv" href={header.resumeUrl} target="_blank" rel="noreferrer" download>
                        <FiDownload aria-hidden="true" />
                        {copy.annex} · {copy.cv}
                    </a>
                )}
                <a href="#contact">{copy.writeMe}</a>
            </div>
        </section>
    );
}

function ProjectSection({ project, num, copy, lang }) {
    const figures = projectFigures(project);
    const details = ['problem', 'architecture', 'solution', 'difficulties', 'result']
        .map((key) => ({ key, text: pick(project[key], lang) }))
        .filter((part) => part.text);
    const tags = Array.isArray(project.tags) ? project.tags : [];
    const links = [
        project.code && { href: externalUrl(project.code), label: copy.project.code },
        project.demo && { href: externalUrl(project.demo), label: copy.project.demo },
    ].filter(Boolean);

    return (
        <section className="doc-section" id={`p-${project.id}`} aria-labelledby={`p-${project.id}-title`}>
            <h2 id={`p-${project.id}-title`}>
                <span className="num">§{num}</span>
                <span>{project.projectName}</span>
            </h2>
            {pick(project.projectDesc, lang) && <p className="project__lede">{pick(project.projectDesc, lang)}</p>}

            <table className="spec">
                <caption className="visually-hidden">{copy.project.facts}</caption>
                <tbody>
                    {pick(project.domain, lang) && (
                        <tr>
                            <th scope="row">{copy.project.domain}</th>
                            <td>{pick(project.domain, lang)}</td>
                        </tr>
                    )}
                    {project.status && copy.statuses[project.status] && (
                        <tr>
                            <th scope="row">{copy.project.status}</th>
                            <td>
                                <span className={`status status--${project.status}`}>{copy.statuses[project.status]}</span>
                            </td>
                        </tr>
                    )}
                    {tags.length > 0 && (
                        <tr>
                            <th scope="row">{copy.project.stack}</th>
                            <td>{tags.join(', ')}</td>
                        </tr>
                    )}
                    {links.length > 0 && (
                        <tr>
                            <th scope="row">{copy.project.links}</th>
                            <td className="project__links">
                                {links.map((link) => (
                                    <a key={link.label} href={link.href} target="_blank" rel="noreferrer">
                                        {link.label}
                                    </a>
                                ))}
                            </td>
                        </tr>
                    )}
                </tbody>
            </table>

            {details.length === 0 && <p className="doc-sub doc-note">{copy.project.pending}</p>}

            {details.map((part, index) => (
                <div className="doc-sub" key={part.key}>
                    <h3>
                        {num}.{index + 1} {copy.project[part.key]}
                    </h3>
                    <p>{part.text}</p>
                </div>
            ))}

            {figures.map((figure, index) => (
                <figure className="figure" key={`${figure.url}-${index}`}>
                    <img src={figure.url} alt={pick(figure.caption, lang) || project.projectName} loading="lazy" />
                    <figcaption>
                        <b>
                            {copy.project.figure} {num}.{index + 1}
                        </b>
                        {pick(figure.caption, lang) ? `. ${pick(figure.caption, lang)}` : `. ${project.projectName}`}
                    </figcaption>
                </figure>
            ))}
        </section>
    );
}

function OtherProjects({ projects, num, copy, lang }) {
    return (
        <section className="doc-section" id="autres-projets" aria-labelledby="autres-projets-title">
            <h2 id="autres-projets-title">
                <span className="num">§{num}</span>
                <span>{copy.others}</span>
            </h2>
            <table className="spec">
                <thead>
                    <tr>
                        <th scope="col">{copy.othersHead.name}</th>
                        <th scope="col">{copy.othersHead.domain}</th>
                        <th scope="col">{copy.othersHead.desc}</th>
                    </tr>
                </thead>
                <tbody>
                    {projects.map((project) => (
                        <tr className="others__row" key={project.id}>
                            <td>{project.projectName}</td>
                            <td>{pick(project.domain, lang)}</td>
                            <td>{pick(project.projectDesc, lang)}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </section>
    );
}

function Career({ experiences, education, num, copy, lang }) {
    return (
        <section className="doc-section" id="parcours" aria-labelledby="parcours-title">
            <SectionHeading num={num}>
                <span id="parcours-title">{copy.career}</span>
            </SectionHeading>

            {experiences.length > 0 && (
                <>
                    <h3 className="doc-subhead">
                        {num}.1 {copy.experience}
                    </h3>
                    <ol className="career">
                        {experiences.map((item) => {
                            const isNow = item.endYear === 'Present';
                            const detail = pick(item.responsibilities, lang) || pick(item.context, lang);
                            const tech = Array.isArray(item.technologies) ? item.technologies : [];
                            return (
                                <li className={`career__item${isNow ? ' career__item--now' : ''}`} key={item.id}>
                                    <p className="career__when">
                                        {isNow && <span className="career__now">{copy.now}</span>}
                                        {period(item.startYear, item.endYear, lang, copy)}
                                    </p>
                                    <div>
                                        <p className="career__role">
                                            {pick(item.jobtitle, lang)}
                                            <span className="career__org">, {item.company}</span>
                                        </p>
                                        {detail && <p className="career__detail">{detail}</p>}
                                        {tech.length > 0 && <p className="career__tech">{tech.join(', ')}</p>}
                                    </div>
                                </li>
                            );
                        })}
                    </ol>
                </>
            )}

            {education.length > 0 && (
                <>
                    <h3 className="doc-subhead">
                        {num}.{experiences.length > 0 ? 2 : 1} {copy.education}
                    </h3>
                    <table className="spec">
                        <thead>
                            <tr>
                                <th scope="col">{copy.eduHead.period}</th>
                                <th scope="col">{copy.eduHead.diploma}</th>
                                <th scope="col">{copy.eduHead.school}</th>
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
        </section>
    );
}

function Skills({ skills, languages, num, copy, lang }) {
    const groups = SKILL_ORDER.map((category) => ({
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

    return (
        <section className="doc-section" id="competences" aria-labelledby="competences-title">
            <SectionHeading num={num}>
                <span id="competences-title">{copy.skills}</span>
            </SectionHeading>
            <table className="spec">
                <tbody>
                    {groups.map((group) => (
                        <tr key={group.category}>
                            <th scope="row">{copy.skillGroups[group.category]}</th>
                            <td>{group.names.join(', ')}</td>
                        </tr>
                    ))}
                    {spoken.length > 0 && (
                        <tr>
                            <th scope="row">{copy.skillGroups.languages}</th>
                            <td>{spoken.join(', ')}</td>
                        </tr>
                    )}
                </tbody>
            </table>
        </section>
    );
}

function Contact({ contact, header, num, copy, lang }) {
    const channels = [
        contact.email && { key: 'email', href: `mailto:${contact.email}`, text: contact.email },
        contact.phone && { key: 'phone', href: `tel:${String(contact.phone).replace(/\s+/g, '')}`, text: contact.phone },
        contact.linkedIn && { key: 'linkedIn', href: externalUrl(contact.linkedIn), text: displayUrl(contact.linkedIn), external: true },
        contact.github && { key: 'github', href: externalUrl(contact.github), text: displayUrl(contact.github), external: true },
        contact.whatsapp && { key: 'whatsapp', href: externalUrl(contact.whatsapp), text: contact.phone || 'WhatsApp', external: true },
    ].filter(Boolean);

    return (
        <section className="doc-section" id="contact" aria-labelledby="contact-title">
            <SectionHeading num={num}>
                <span id="contact-title">{copy.contact}</span>
            </SectionHeading>
            <div className="contact">
                <div>
                    <p className="contact__lede">{copy.contactLede}</p>
                    <ContactForm copy={copy.form} />
                </div>
                <table className="spec">
                    <tbody>
                        {channels.map((channel) => (
                            <tr key={channel.key}>
                                <th scope="row">{copy.channels[channel.key]}</th>
                                <td>
                                    <a href={channel.href} {...(channel.external ? { target: '_blank', rel: 'noreferrer' } : {})}>
                                        {channel.text}
                                    </a>
                                </td>
                            </tr>
                        ))}
                        {pick(contact.address, lang) && (
                            <tr>
                                <th scope="row">{copy.channels.location}</th>
                                <td>{pick(contact.address, lang)}</td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            {header.resumeUrl && (
                <div className="annex">
                    <div>
                        <h2>{copy.annexTitle}</h2>
                        <p>{copy.annexText}</p>
                    </div>
                    <a className="doc-cv" href={header.resumeUrl} target="_blank" rel="noreferrer" download>
                        <FiDownload aria-hidden="true" />
                        {copy.cv}
                    </a>
                </div>
            )}
        </section>
    );
}

export default function Dossier() {
    const { themeMode } = useContext(ThemeContext);
    const { language } = useContext(LanguageContext);
    const lang = language === 'en' ? 'en' : 'fr';
    const copy = dossierCopy[lang];

    const header = useSectionData('header', headerFallback);
    const projectsRaw = useSectionData('projects', projectsFallback);
    const experiences = useSectionData('experiences', experienceFallback) || [];
    const education = useSectionData('education', educationFallback) || [];
    const skills = useSectionData('skills', skillsFallback) || [];
    const languages = useSectionData('languages', languagesFallback) || [];
    const contact = useSectionData('contactInfo', contactFallback) || {};

    const { featured, others } = useMemo(() => {
        const projects = Array.isArray(projectsRaw) ? projectsRaw : [];
        const flagged = projects.filter((p) => p.featured);
        const lead = (flagged.length > 0 ? flagged : projects).slice(0, MAX_FEATURED);
        const leadIds = new Set(lead.map((p) => p.id));
        return { featured: lead, others: projects.filter((p) => !leadIds.has(p.id)) };
    }, [projectsRaw]);

    // Section numbers are cross-references (the summary and the margin index
    // point to them), so they are derived once from the actual content.
    const entries = useMemo(() => {
        const list = [{ id: 'resume', title: copy.summary }];
        featured.forEach((p) => list.push({ id: `p-${p.id}`, title: p.projectName, short: p.projectName.split(' — ')[0] }));
        if (others.length > 0) list.push({ id: 'autres-projets', title: copy.others });
        if (experiences.length > 0 || education.length > 0) list.push({ id: 'parcours', title: copy.career });
        if (skills.length > 0) list.push({ id: 'competences', title: copy.skills });
        list.push({ id: 'contact', title: copy.contact });
        return list.map((entry, index) => ({ ...entry, num: index }));
    }, [featured, others.length, experiences.length, education.length, skills.length, copy]);

    const numbering = useMemo(() => Object.fromEntries(entries.map((e) => [e.id, e.num])), [entries]);
    const active = useActiveSection(entries.map((e) => e.id));
    const activeEntry = entries.find((e) => e.id === active) || entries[0];

    const updated = useLastUpdate(lang);

    useEffect(() => {
        document.documentElement.lang = lang;
    }, [lang]);

    // The browser looks for the #section of a shared link before React has
    // rendered the page, so honour the hash once the sections exist.
    useEffect(() => {
        const id = decodeURIComponent(window.location.hash.slice(1));
        if (!id) return;
        const target = document.getElementById(id);
        if (target) target.scrollIntoView();
    }, []);

    return (
        <div className="dossier" data-theme={themeMode === 'dark' ? 'dark' : 'light'}>
            <a className="dossier-skip" href="#contenu">
                {copy.skip}
            </a>
            <DocBar
                copy={copy}
                name={header.name || ''}
                resumeUrl={header.resumeUrl}
                currentLabel={`§${activeEntry.num} ${activeEntry.short || activeEntry.title}`}
                entries={entries}
                active={active}
            />
            <div className="dossier-layout">
                <MarginIndex entries={entries} active={active} copy={copy} resumeUrl={header.resumeUrl} />
                <main className="dossier-main" id="contenu">
                    <Cover
                        header={header}
                        contact={contact}
                        featured={featured}
                        numbering={numbering}
                        copy={copy}
                        lang={lang}
                        updated={updated}
                    />
                    {featured.map((project) => (
                        <ProjectSection key={project.id} project={project} num={numbering[`p-${project.id}`]} copy={copy} lang={lang} />
                    ))}
                    {others.length > 0 && <OtherProjects projects={others} num={numbering['autres-projets']} copy={copy} lang={lang} />}
                    {(experiences.length > 0 || education.length > 0) && (
                        <Career experiences={experiences} education={education} num={numbering.parcours} copy={copy} lang={lang} />
                    )}
                    {skills.length > 0 && <Skills skills={skills} languages={languages} num={numbering.competences} copy={copy} lang={lang} />}
                    <Contact contact={contact} header={header} num={numbering.contact} copy={copy} lang={lang} />
                    <footer className="doc-end">
                        <span>{copy.end}</span>
                        <span>
                            © {new Date().getFullYear()} {header.name}
                        </span>
                    </footer>
                </main>
            </div>
        </div>
    );
}
