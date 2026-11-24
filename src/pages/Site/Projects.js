import React from 'react';
import { Helmet } from 'react-helmet';
import { Link } from 'react-router-dom';
import { FiArrowRight } from 'react-icons/fi';

import { useSite } from '../../components/Lagune/site/SiteContext';
import { RevealText } from '../../components/Lagune/site/motion';
import { shortName } from '../../components/Lagune/site/useSiteContent';
import ProjectSignature from '../../components/Lagune/site/ProjectSignature';
import { pick, projectFigures } from '../../components/Lagune/content';

// One card per project: its screenshot (or its own patch of water until the
// owner adds one), name, domain, proof and stack; the whole card opens the
// detailed case study.
function ProjectCard({ project, copy, lang, large }) {
    const figure = projectFigures(project)[0];
    const status = project.status && copy.statuses[project.status];
    const proof = pick(project.proof, lang);
    const evidence = [status, proof].filter(Boolean).join(' · ');
    const tags = (Array.isArray(project.tags) ? project.tags : []).slice(0, 4);
    const name = shortName(project);

    return (
        <Link className={`pcard${large ? ' pcard--large' : ''}`} to={`/projets/${project.slug}`}>
            <div className="pcard__media">
                {figure ? (
                    <img src={figure.url} alt="" loading="lazy" />
                ) : (
                    <ProjectSignature seed={project.slug} />
                )}
            </div>
            <div className="pcard__body">
                <h3 className="pcard__name">{name}</h3>
                {pick(project.domain, lang) && <p className="pcard__domain">{pick(project.domain, lang)}</p>}
                {evidence && <p className="pcard__evidence">{evidence}</p>}
                {pick(project.projectDesc, lang) && <p className="pcard__desc">{pick(project.projectDesc, lang)}</p>}
                {tags.length > 0 && (
                    <ul className="pcard__tags" aria-label={copy.project.stack}>
                        {tags.map((tag) => (
                            <li key={tag}>{tag}</li>
                        ))}
                    </ul>
                )}
                <span className="pcard__more">
                    {copy.readCase}
                    <FiArrowRight aria-hidden="true" />
                </span>
            </div>
        </Link>
    );
}

export default function Projects() {
    const { content, copy, lang } = useSite();
    const { projects } = content;
    const page = copy.pages.projects;

    return (
        <>
            <Helmet>
                <title>{`${page.title} — ${content.header.name}`}</title>
            </Helmet>
            <section className="page-head">
                <RevealText as="h1" className="page-head__title" text={page.title} data-calm />
                <p className="page-head__intro" data-calm>
                    {page.intro}
                </p>
            </section>

            <section className="band band--flush" aria-labelledby="featured-title">
                <h2 className="cards-title" id="featured-title" data-calm>
                    {copy.featuredProjects}
                </h2>
                <ul className="pcards pcards--featured" data-calm>
                    {projects.featured.map((project) => (
                        <li key={project.id}>
                            <ProjectCard project={project} copy={copy} lang={lang} large />
                        </li>
                    ))}
                </ul>
            </section>

            {projects.others.length > 0 && (
                <section className="band band--flush" aria-labelledby="others-title">
                    <h2 className="cards-title" id="others-title" data-calm>
                        {copy.otherProjects}
                    </h2>
                    <ul className="pcards" data-calm>
                        {projects.others.map((project) => (
                            <li key={project.id}>
                                <ProjectCard project={project} copy={copy} lang={lang} />
                            </li>
                        ))}
                    </ul>
                </section>
            )}
        </>
    );
}
