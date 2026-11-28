import React from 'react';
import { Helmet } from 'react-helmet';
import { Link } from 'react-router-dom';
import { FiArrowRight } from 'react-icons/fi';

import { useSite } from '../../components/Lagune/site/SiteContext';
import { RevealText } from '../../components/Lagune/site/motion';
import { shortName } from '../../components/Lagune/site/useSiteContent';
import ProjectSignature from '../../components/Lagune/site/ProjectSignature';
import { pick, projectFigures } from '../../components/Lagune/content';

const PREVIEW_STEPS = 4;

// No screenshot yet but a flow: the card shows how the system works, the
// first steps on a line of light, instead of a decorative picture.
function flowSteps(project, lang) {
    return pick(project.flow, lang)
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter(Boolean);
}

function FlowPreview({ project, copy, lang }) {
    const steps = flowSteps(project, lang);
    const shown = steps.slice(0, PREVIEW_STEPS);
    const more = steps.length - shown.length;
    return (
        <div className="flow-preview">
            <p className="flow-preview__title">{pick(project.flowTitle, lang) || copy.project.flow}</p>
            <ol className="flow-preview__steps">
                {shown.map((step, index) => (
                    <li key={index}>
                        <span className="flow-preview__num">{String(index + 1).padStart(2, '0')}</span>
                        <span className="flow-preview__text">{step}</span>
                    </li>
                ))}
            </ol>
            {more > 0 && <p className="flow-preview__more">{copy.moreSteps(more)}</p>}
        </div>
    );
}

function hasFlow(project, lang) {
    return flowSteps(project, lang).length > 1;
}

function hasVisual(project, lang) {
    return projectFigures(project).length > 0 || hasFlow(project, lang);
}

// One card per project: its screenshot, else the flow of its case study,
// else only a thin strip of its own water (a big decorative picture would
// promise a visual the project does not have yet). The whole card opens the
// detailed case study.
function ProjectCard({ project, copy, lang, large, wide }) {
    const figure = projectFigures(project)[0];
    const flow = !figure && hasFlow(project, lang);
    const mediaKind = figure ? 'shot' : flow ? 'flow' : 'strip';
    const status = project.status && copy.statuses[project.status];
    const proof = pick(project.proof, lang);
    const evidence = [status, proof].filter(Boolean).join(' · ');
    const tags = (Array.isArray(project.tags) ? project.tags : []).slice(0, 4);
    const name = shortName(project);

    return (
        <Link className={`pcard${large ? ' pcard--large' : ''}${wide ? ' pcard--wide' : ''}`} to={`/projets/${project.slug}`}>
            <div className={`pcard__media pcard__media--${mediaKind}`}>
                {mediaKind === 'shot' && <img src={figure.url} alt="" loading="lazy" />}
                {mediaKind === 'flow' && <FlowPreview project={project} copy={copy} lang={lang} />}
                {mediaKind === 'strip' && <ProjectSignature seed={project.slug} />}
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
                    {projects.featured.map((project, index) => {
                        // The lead project spreads across the row when it has
                        // something to show (a screenshot or its flow).
                        const wide = index === 0 && hasVisual(project, lang);
                        return (
                            <li key={project.id} className={wide ? 'is-wide' : undefined}>
                                <ProjectCard project={project} copy={copy} lang={lang} large wide={wide} />
                            </li>
                        );
                    })}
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
