import React,{ useContext } from 'react';
import Marquee from "react-fast-marquee";
import { FaLaravel } from 'react-icons/fa';

import './Skills.css'

import { ThemeContext } from '../../contexts/ThemeContext';
import { LanguageContext } from '../../contexts/LanguageContext';
import { skillsData as skillsDataFallback, skillCategories } from '../../data/skillsData'
import { skillsImage } from '../../utils/skillsImage'
import { useSectionData } from '../../hooks/useSectionData'

// Skills saved via the admin before the category field existed have no
// `category` at all — infer one from the name so they don't all collapse
// into a single undifferentiated "Autre" group.
const KNOWN_SKILL_CATEGORIES = {
    laravel: 'Backend',
    php: 'Backend',
    django: 'Backend',
    python: 'Data & IA',
    react: 'Frontend',
    angular: 'Frontend',
    javascript: 'Frontend',
    mysql: 'Database',
    postgresql: 'Database',
    git: 'DevOps/Cloud',
};

function categoryForSkill(skill) {
    if (skill.category && skillCategories.includes(skill.category)) return skill.category;
    return KNOWN_SKILL_CATEGORIES[skill.name.toLowerCase()] || 'Autre';
}

function groupByCategory(skills) {
    const groups = {};
    for (const skill of skills) {
        const category = categoryForSkill(skill);
        if (!groups[category]) groups[category] = [];
        groups[category].push(skill);
    }
    // Stable, meaningful order; unknown/legacy categories (or none) land under "Autre".
    return skillCategories
        .map((category) => ({ category, skills: groups[category] || [] }))
        .filter((group) => group.skills.length > 0);
}

function Skills() {

    const { theme } = useContext(ThemeContext);
    const { t } = useContext(LanguageContext);
    const skillsData = useSectionData('skills', skillsDataFallback);
    const groupedSkills = groupByCategory(skillsData);

    const skillBoxStyle = {
        backgroundColor: theme.secondary,
        boxShadow: `0px 0px 30px ${theme.primary30}`
    }

    return (
        <div className="skills" style={{backgroundColor: theme.secondary}}>
            <div className="skillsHeader">
                <h2 style={{color: theme.primary}}>{t.skills.title}</h2>
            </div>
            <div className="skillsContainer">
                {groupedSkills.map(({ category, skills }) => (
                    <div className="skill--category" key={category}>
                        <h4 className="skill--categoryTitle" style={{color: theme.tertiary80}}>{category}</h4>
                        <div className="skill--scroll">
                            <Marquee
                                gradient={false}
                                speed={80}
                                pauseOnHover={true}
                                pauseOnClick={true}
                                delay={0}
                                play={true}
                                direction="left"
                            >
                                {skills.map((skill) => (
                                    <div className="skill--box" key={skill.id} style={skillBoxStyle}>
                                        {skill.iconUrl ? (
                                            <img src={skill.iconUrl} alt={skill.name} />
                                        ) : skill.name.toLowerCase() === 'laravel' ? (
                                            <FaLaravel style={{ fontSize: '50px', color: '#FF2D20' }} />
                                        ) : (
                                            <img src={skillsImage(skill.name)} alt={skill.name} />
                                        )}
                                        <h3 style={{color: theme.tertiary}}>
                                            {skill.name}
                                        </h3>
                                    </div>
                                ))}
                            </Marquee>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    )
}

export default Skills
