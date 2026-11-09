import React,{useContext} from 'react';
import { FaBriefcase } from 'react-icons/fa';
import Zoom from 'react-reveal/Zoom';
import Fade from 'react-reveal/Fade';

import { ThemeContext } from '../../contexts/ThemeContext';
import { LanguageContext } from '../../contexts/LanguageContext';

import './Experience.css';

import { experienceData as experienceDataFallback } from '../../data/experienceData'
import ExperienceCard from './ExperienceCard';
import { useSectionData } from '../../hooks/useSectionData';

function Experience() {

    const { theme } = useContext(ThemeContext);
    const { t } = useContext(LanguageContext);
    const experienceData = useSectionData('experiences', experienceDataFallback);

    return (
        <div className="experience" id="experience" style={{backgroundColor: theme.secondary}}>
            <div className="experience-header">
                <Zoom>
                    <div className="experience-header--icon">
                        <FaBriefcase style={{ color: theme.primary, width: '100%', height: '100%' }} />
                    </div>
                </Zoom>
                <h1 className="section-title" style={{color:theme.primary}}>{t.experience.title}</h1>
            </div>

            <div className="experience-timeline">
                <div className="experience-timeline--line" style={{ backgroundColor: theme.primary30 }} />
                {experienceData.map((exp, index) => (
                    <Fade bottom delay={index * 80} key={exp.id}>
                        <div className="experience-timeline--item">
                            <span
                                className="experience-timeline--dot"
                                style={{ backgroundColor: theme.primary, boxShadow: `0 0 0 4px ${theme.primary30}` }}
                            />
                            <ExperienceCard
                                id={exp.id}
                                jobtitle={exp.jobtitle}
                                company={exp.company}
                                startYear={exp.startYear}
                                endYear={exp.endYear}
                                context={exp.context}
                                role={exp.role}
                                responsibilities={exp.responsibilities}
                                technologies={exp.technologies}
                                results={exp.results}/>
                        </div>
                    </Fade>
                ))}
            </div>
        </div>
    )
}

export default Experience
