import { useMemo } from 'react';

import { useSectionData } from '../../../hooks/useSectionData';
import { headerData as headerFallback } from '../../../data/headerData';
import { projectsData as projectsFallback } from '../../../data/projectsData';
import { experienceData as experienceFallback } from '../../../data/experienceData';
import { educationData as educationFallback } from '../../../data/educationData';
import { skillsData as skillsFallback } from '../../../data/skillsData';
import { languagesData as languagesFallback } from '../../../data/languagesData';
import { contactInfoData as contactFallback } from '../../../data/contactInfoData';

const MAX_FEATURED = 4;

// "Polo ESATIC — API de vente…" -> "polo-esatic". Accents stripped so the
// address reads the same in any keyboard layout.
export function slugify(text) {
    return String(text || '')
        .split(' — ')[0]
        .normalize('NFD')
        .replace(/[̀-ͯ]/g, '')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');
}

export function shortName(project) {
    return String(project.projectName || '').split(' — ')[0];
}

// Every page reads the same admin-edited content through this hook, so a
// change saved in /admin shows on all of them.
export function useSiteContent() {
    const header = useSectionData('header', headerFallback);
    const projectsRaw = useSectionData('projects', projectsFallback);
    const experiences = useSectionData('experiences', experienceFallback) || [];
    const education = useSectionData('education', educationFallback) || [];
    const skills = useSectionData('skills', skillsFallback) || [];
    const languages = useSectionData('languages', languagesFallback) || [];
    const contact = useSectionData('contactInfo', contactFallback) || {};

    const projects = useMemo(() => {
        const list = Array.isArray(projectsRaw) ? projectsRaw : [];
        const used = new Set();
        const withSlugs = list.map((project) => {
            let slug = slugify(project.projectName) || `projet-${project.id}`;
            if (used.has(slug)) slug = `${slug}-${project.id}`;
            used.add(slug);
            return { ...project, slug };
        });
        const flagged = withSlugs.filter((p) => p.featured);
        const featured = (flagged.length > 0 ? flagged : withSlugs).slice(0, MAX_FEATURED);
        const featuredIds = new Set(featured.map((p) => p.id));
        const others = withSlugs.filter((p) => !featuredIds.has(p.id));
        return { all: [...featured, ...others], featured, others };
    }, [projectsRaw]);

    return { header, projects, experiences, education, skills, languages, contact };
}
