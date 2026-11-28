import { useMemo } from 'react';

import { withSlugs } from './slug';

import { useSectionData } from '../../../hooks/useSectionData';
import { headerData as headerFallback } from '../../../data/headerData';
import { projectsData as projectsFallback } from '../../../data/projectsData';
import { experienceData as experienceFallback } from '../../../data/experienceData';
import { educationData as educationFallback } from '../../../data/educationData';
import { skillsData as skillsFallback } from '../../../data/skillsData';
import { languagesData as languagesFallback } from '../../../data/languagesData';
import { contactInfoData as contactFallback } from '../../../data/contactInfoData';

const MAX_FEATURED = 4;

export { slugify, shortName } from './slug';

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
    // Quotes only from real people, entered in the admin; none are bundled.
    const testimonials = useSectionData('testimonials', []) || [];

    const projects = useMemo(() => {
        const list = Array.isArray(projectsRaw) ? projectsRaw : [];
        const slugged = withSlugs(list);
        const flagged = slugged.filter((p) => p.featured);
        const featured = (flagged.length > 0 ? flagged : slugged).slice(0, MAX_FEATURED);
        const featuredIds = new Set(featured.map((p) => p.id));
        const others = slugged.filter((p) => !featuredIds.has(p.id));
        return { all: [...featured, ...others], featured, others };
    }, [projectsRaw]);

    return { header, projects, experiences, education, skills, languages, contact, testimonials };
}
