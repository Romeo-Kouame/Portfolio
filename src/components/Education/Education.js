import React, { useContext } from 'react';
import { FaGraduationCap } from 'react-icons/fa';

import { ThemeContext } from '../../contexts/ThemeContext';
import { LanguageContext } from '../../contexts/LanguageContext';

import './Education.css'
import EducationCard from './EducationCard';

import { educationData as educationDataFallback } from '../../data/educationData'
import { useSectionData } from '../../hooks/useSectionData'

function Education() {

    const { theme } = useContext(ThemeContext);
    const { t } = useContext(LanguageContext);
    const educationData = useSectionData('education', educationDataFallback);
    return (
        <div className="education" id="resume" style={{backgroundColor: theme.secondary}}>

            <div className="education-body">
                <div className="education-description">
                <h1 style={{color:theme.primary}}>{t.education.title}</h1>
                    {educationData.map(edu => (
                        <EducationCard 
                            key={edu.id}
                            id={edu.id}
                            institution={edu.institution}
                            course={edu.course}
                            startYear={edu.startYear}
                            endYear={edu.endYear}
                        />
                    ))}
                </div>
                <div className="education-image">
                    <FaGraduationCap style={{ width: '100%', height: 'auto', color: theme.primary }} />
                </div>
            </div>
        </div>
    )
}

export default Education
