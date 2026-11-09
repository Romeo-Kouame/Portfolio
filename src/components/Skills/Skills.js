import React, { useContext, useState } from 'react';
import { skillsImage } from '../../utils/skillsImage';

import './Skills.css';
import { ThemeContext } from '../../contexts/ThemeContext';
import { LanguageContext } from '../../contexts/LanguageContext';
import { skillsData as skillsDataFallback } from '../../data/skillsData';
import { useSectionData } from '../../hooks/useSectionData';

const categories = ['frontend', 'backend', 'database', 'devops', 'design', 'other'];
const categoryColors = { backend: '#059669', frontend: '#2563eb', database: '#4f46e5', devops: '#d97706', design: '#db2777', other: '#64748b' };
const categoryForegrounds = { backend: '#062017', frontend: '#FFFFFF', database: '#FFFFFF', devops: '#1F2937', design: '#FFFFFF', other: '#FFFFFF' };
const skillDescriptions = {
    laravel: { fr: 'Framework PHP', en: 'PHP framework' }, php: { fr: 'Langage côté serveur', en: 'Server-side language' },
    django: { fr: 'Framework Python', en: 'Python framework' }, python: { fr: 'Langage polyvalent', en: 'General-purpose language' },
    react: { fr: 'Interfaces dynamiques', en: 'Dynamic interfaces' }, angular: { fr: 'Framework frontend', en: 'Frontend framework' },
    javascript: { fr: 'Langage du web', en: 'Web programming language' }, mysql: { fr: 'Base relationnelle', en: 'Relational database' },
    postgresql: { fr: 'Base relationnelle', en: 'Relational database' }, git: { fr: 'Gestion de versions', en: 'Version control' },
    'tailwind css': { fr: 'Styles utilitaires pour le web', en: 'Utility-first CSS framework' },
    render: { fr: 'Hébergement et déploiement', en: 'Hosting and deployment' },
    vercel: { fr: 'Déploiement et hébergement web', en: 'Web hosting and deployment' },
    'node.js': { fr: 'Environnement JavaScript côté serveur', en: 'Server-side JavaScript runtime' },
    'next.js': { fr: 'Framework basé sur React', en: 'React framework' },
    flask: { fr: 'Micro-framework Python', en: 'Python microframework' },
    sqlite: { fr: 'Base de données relationnelle embarquée', en: 'Embedded relational database' },
    mongodb: { fr: 'Base de données orientée documents', en: 'Document database' },
    docker: { fr: 'Conteneurisation d’applications', en: 'Application containerization' },
    html: { fr: 'Structure des pages web', en: 'Web page structure' },
    css: { fr: 'Mise en forme des interfaces web', en: 'Web interface styling' },
    bootstrap: { fr: 'Framework CSS responsive', en: 'Responsive CSS framework' },
    'bootstrap studio': { fr: 'Conception visuelle de sites web', en: 'Visual website design tool' },
};

const categoryBySkill = {
    laravel: 'backend', php: 'backend', django: 'backend', python: 'backend',
    nodejs: 'backend', flask: 'backend',
    react: 'frontend',
    angular: 'frontend',
    javascript: 'frontend',
    nextjs: 'frontend', html: 'frontend', css: 'frontend', bootstrap: 'frontend',
    tailwindcss: 'frontend',
    mysql: 'database', postgresql: 'database', sqlite: 'database', mongodb: 'database',
    git: 'devops',
    docker: 'devops',
    render: 'devops',
    vercel: 'devops',
    bootstrapstudio: 'design',
};

const normalizeSkillName = (name) => String(name || '')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');

const getSkillCategory = (skill) => {
    const knownCategory = categoryBySkill[normalizeSkillName(skill.name)];
    return knownCategory || (categories.includes(skill.category) ? skill.category : 'other');
};

function Skills() {
    const { theme } = useContext(ThemeContext);
    const { language, t } = useContext(LanguageContext);
    const skillsData = useSectionData('skills', skillsDataFallback);
    const [activeCategory, setActiveCategory] = useState('frontend');
    // Keep newly declared stacks visible when an older admin list is already
    // stored in the database; existing admin entries remain authoritative.
    const seenSkillNames = new Set();
    const visibleSkills = [...skillsData, ...skillsDataFallback].filter((skill) => {
        const name = normalizeSkillName(skill.name);
        if (!name || seenSkillNames.has(name)) return false;
        seenSkillNames.add(name);
        return true;
    });

    const groupedSkills = categories.map((category) => ({
        category,
        skills: visibleSkills.filter((skill) => {
            return getSkillCategory(skill) === category;
        }),
    }));
    const activeGroup = groupedSkills.find(({ category }) => category === activeCategory) || groupedSkills[0];

    return (
        <section
            className="skills"
            style={{
                backgroundColor: theme.secondary,
                '--skills-accent': theme.primary,
                '--skills-on-accent': theme.type === 'dark' ? '#0B1220' : '#ffffff',
                '--skills-card': theme.type === 'dark' ? '#111C2D' : '#FFFFFF',
                '--skills-border': theme.type === 'dark' ? 'rgba(148, 163, 184, .18)' : 'rgba(15, 23, 42, .12)',
                '--skills-muted': theme.tertiary70,
                '--skills-text': theme.tertiary,
            }}
            aria-labelledby="skills-title"
        >
            <div className="skillsHeader">
                <h2 id="skills-title" className="section-title" style={{ color: theme.tertiary }}>STACK <span style={{ color: theme.type === 'dark' ? '#344256' : '#D9E2EC' }}>TECHNIQUE.</span></h2>
                <p>{language === 'fr' ? 'Les technologies que j’utilise pour concevoir et développer.' : 'The tools I use to design and build.'}</p>
            </div>
            <div className="skills-layout">
                <div className="skills-categories" role="tablist" aria-label={language === 'fr' ? 'Catégories de stacks' : 'Stack categories'}>
                    {groupedSkills.map(({ category, skills }, index) => skills.length > 0 && (
                        <button key={category} type="button" role="tab" aria-selected={activeCategory === category}
                            className={activeCategory === category ? 'skills-category is-active' : 'skills-category'}
                            onClick={() => setActiveCategory(category)}
                            style={activeCategory === category ? {
                                '--category-color': categoryColors[category],
                                '--category-foreground': categoryForegrounds[category],
                            } : {}}>
                            <span className="skills-category-number">0{index + 1}</span>
                            <span>{t.skills.groups[category]}</span>
                            <span className="skills-category-count">{skills.length}</span>
                        </button>
                    ))}
                </div>
                <div className="skills-tools" role="tabpanel" aria-label={t.skills.groups[activeCategory]}>
                    {(activeGroup?.skills || []).map((skill) => {
                        const icon = skill.iconUrl || skillsImage(skill.name);
                        return (
                            <article className="skill-card" key={skill.id || skill.name} style={{ '--category-color': categoryColors[activeCategory] }}>
                                <div className="skill-card-icon" style={{ '--category-color': categoryColors[activeCategory] }}>
                                    {icon ? <img src={icon} alt="" loading="lazy" /> : <span>{skill.name?.slice(0, 2)?.toUpperCase()}</span>}
                                </div>
                                <div className="skill-card-copy">
                                    <h3>{skill.name}</h3>
                                    {(skill.description?.[language] || (typeof skill.description === 'string' && skill.description) || skillDescriptions[String(skill.name || '').toLowerCase()]?.[language]) &&
                                        <p>{skill.description?.[language] || (typeof skill.description === 'string' && skill.description) || skillDescriptions[String(skill.name || '').toLowerCase()]?.[language]}</p>}
                                </div>
                                <span className="skill-card-dot" style={{ backgroundColor: categoryColors[activeCategory] }} />
                            </article>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}

export default Skills;
