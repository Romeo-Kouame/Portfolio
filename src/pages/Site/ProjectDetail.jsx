import React from 'react';
import { Helmet } from 'react-helmet';
import { Link, useParams } from 'react-router-dom';
import { FiArrowLeft, FiArrowRight } from 'react-icons/fi';

import { useSite } from '../../components/Lagune/site/SiteContext';
import { ProjectBody, ProjectProof, Wake } from '../../components/Lagune/site/parts';
import { RevealText } from '../../components/Lagune/site/motion';
import { shortName } from '../../components/Lagune/site/useSiteContent';
import { pick, useIgnite } from '../../components/Lagune/content';

export default function ProjectDetail() {
    const { slug } = useParams();
    const { content, copy, lang } = useSite();
    const list = content.projects.all;
    const index = list.findIndex((p) => p.slug === slug);
    const project = index >= 0 ? list[index] : null;
    useIgnite([slug, lang, Boolean(project)]);

    if (!project) {
        return (
            <section className="page-head">
                <h1 className="page-head__title">{copy.pages.projects.title}</h1>
                <p className="page-head__intro">{copy.projectMissing}</p>
                <Link className="ghost-link" to="/projets">
                    <FiArrowLeft aria-hidden="true" />
                    {copy.allProjects}
                </Link>
            </section>
        );
    }

    // "Polo ESATIC — API de vente…": the name is the title, the rest its subtitle.
    const subtitle = String(project.projectName || '').split(' — ').slice(1).join(' — ');
    const prev = list[(index - 1 + list.length) % list.length];
    const next = list[(index + 1) % list.length];

    return (
        <>
            <Helmet>
                <title>{`${shortName(project)} — ${content.header.name}`}</title>
                {pick(project.projectDesc, lang) && <meta name="description" content={pick(project.projectDesc, lang)} />}
            </Helmet>

            <article className="project project--page" aria-labelledby="project-title">
                <Link className="back-link" to="/projets" data-magnetic="0.2" data-calm>
                    <FiArrowLeft aria-hidden="true" />
                    {copy.allProjects}
                </Link>
                <header className="project__head is-lit" data-ignite data-calm>
                    <RevealText as="h1" id="project-title" className="project__title project__title--page" text={shortName(project)} />
                    {subtitle && <p className="project__subtitle">{subtitle}</p>}
                    <Wake />
                </header>
                <ProjectProof project={project} copy={copy} lang={lang} />
                <ProjectBody project={project} copy={copy} lang={lang} />
            </article>

            {list.length > 1 && (
                <nav className="pager" aria-label={copy.allProjects} data-calm>
                    <Link className="pager__link" to={`/projets/${prev.slug}`} data-magnetic="0.15">
                        <span className="pager__label">
                            <FiArrowLeft aria-hidden="true" /> {copy.prevProject}
                        </span>
                        <span className="pager__name">{shortName(prev)}</span>
                    </Link>
                    <Link className="pager__link pager__link--next" to={`/projets/${next.slug}`} data-magnetic="0.15">
                        <span className="pager__label">
                            {copy.nextProject} <FiArrowRight aria-hidden="true" />
                        </span>
                        <span className="pager__name">{shortName(next)}</span>
                    </Link>
                </nav>
            )}
        </>
    );
}
