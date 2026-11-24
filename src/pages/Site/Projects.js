import React, { useEffect, useRef, useState } from 'react';
import { Helmet } from 'react-helmet';
import { Link } from 'react-router-dom';
import { FiArrowUpRight } from 'react-icons/fi';

import { useSite } from '../../components/Lagune/site/SiteContext';
import { RevealText, prefersReducedMotion } from '../../components/Lagune/site/motion';
import { shortName } from '../../components/Lagune/site/useSiteContent';
import { pick, projectFigures } from '../../components/Lagune/content';

// Hovering a project that has screenshots floats its first image beside
// the cursor (desktop only); projects without images simply light up.
function usePreview() {
    const ref = useRef(null);
    const [src, setSrc] = useState('');
    useEffect(() => {
        if (prefersReducedMotion() || !window.matchMedia('(pointer: fine)').matches) return undefined;
        let x = 0;
        let y = 0;
        let cx = 0;
        let cy = 0;
        let raf = 0;
        const loop = () => {
            cx += (x - cx) * 0.14;
            cy += (y - cy) * 0.14;
            if (ref.current) ref.current.style.transform = `translate3d(${cx + 24}px, ${cy - 90}px, 0)`;
            raf = requestAnimationFrame(loop);
        };
        const onMove = (e) => {
            x = e.clientX;
            y = e.clientY;
        };
        document.addEventListener('pointermove', onMove, { passive: true });
        raf = requestAnimationFrame(loop);
        return () => {
            cancelAnimationFrame(raf);
            document.removeEventListener('pointermove', onMove);
        };
    }, []);
    return { ref, src, setSrc };
}

export default function Projects() {
    const { content, copy, lang } = useSite();
    const { projects } = content;
    const preview = usePreview();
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

            <section className="band band--flush" aria-label={page.title}>
                <ol className="project-index" data-calm>
                    {projects.all.map((project) => {
                        const status = project.status && copy.statuses[project.status];
                        const proof = pick(project.proof, lang);
                        const figure = projectFigures(project)[0];
                        return (
                            <li key={project.id}>
                                <Link
                                    className="project-row"
                                    to={`/projets/${project.slug}`}
                                    onPointerEnter={() => preview.setSrc(figure ? figure.url : '')}
                                    onPointerLeave={() => preview.setSrc('')}
                                >
                                    <span className="project-row__name">{shortName(project)}</span>
                                    <span className="project-row__domain">{pick(project.domain, lang)}</span>
                                    <span className="project-row__evidence">{[status, proof].filter(Boolean).join(' · ')}</span>
                                    <FiArrowUpRight className="project-row__arrow" aria-hidden="true" />
                                </Link>
                            </li>
                        );
                    })}
                </ol>
            </section>

            <div ref={preview.ref} className={`hover-preview${preview.src ? ' is-on' : ''}`} aria-hidden="true">
                {preview.src && <img src={preview.src} alt="" />}
            </div>
        </>
    );
}
