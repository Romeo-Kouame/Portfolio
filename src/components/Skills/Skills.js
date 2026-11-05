import React,{ useContext } from 'react';
import Marquee from "react-fast-marquee";
import { FaLaravel } from 'react-icons/fa';

import './Skills.css'

import { ThemeContext } from '../../contexts/ThemeContext';
import { LanguageContext } from '../../contexts/LanguageContext';
import { skillsData as skillsDataFallback } from '../../data/skillsData'
import { skillsImage } from '../../utils/skillsImage'
import { useSectionData } from '../../hooks/useSectionData'

function Skills() {

    const { theme } = useContext(ThemeContext);
    const { t } = useContext(LanguageContext);
    const skillsData = useSectionData('skills', skillsDataFallback);

    const skillBoxStyle = {
        backgroundColor: theme.secondary70 || theme.secondary,
        borderColor: theme.primary30,
        boxShadow: `0 2px 12px ${theme.primary30}`,
    }

    return (
        <div className="skills" id="skills" style={{backgroundColor: theme.secondary}}>
            <div className="skillsHeader">
                <span className="skills--eyebrow" style={{ color: theme.tertiary }}>{`// stack technique`}</span>
                <h2 style={{color: theme.primary}}>{t.skills.title}</h2>
            </div>
            <div className="skillsContainer">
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
                        {skillsData.map((skill) => (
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
        </div>
    )
}

export default Skills
