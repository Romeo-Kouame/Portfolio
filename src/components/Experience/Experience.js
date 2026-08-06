import React,{useContext} from 'react';
import { FaBriefcase } from 'react-icons/fa';

import { ThemeContext } from '../../contexts/ThemeContext';
import { LanguageContext } from '../../contexts/LanguageContext';

import './Experience.css';

import { experienceData } from '../../data/experienceData'
import ExperienceCard from './ExperienceCard';

function Experience() {

    const { theme } = useContext(ThemeContext);
    const { t } = useContext(LanguageContext);
    return (
        <div className="experience" id="experience" style={{backgroundColor: theme.secondary}}>
             <div className="experience-body">
                 <div className="experience-image">
                     <FaBriefcase style={{ width: '100%', height: 'auto', color: theme.primary }} />
                 </div>
                 <div className="experience-description">
                    <h1 style={{color:theme.primary}}>{t.experience.title}</h1>
                    {experienceData.map(exp =>(
                        <ExperienceCard 
                            key={exp.id}
                            id={exp.id}
                            jobtitle={exp.jobtitle}
                            company={exp.company}
                            startYear={exp.startYear}
                            endYear={exp.endYear}/>
                    ))}
                 </div>
             </div>
        </div>
    )
}

export default Experience
