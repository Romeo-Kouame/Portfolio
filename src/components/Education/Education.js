import React, { useContext } from 'react';
import { FaGraduationCap } from 'react-icons/fa';
import Zoom from 'react-reveal/Zoom';

import { ThemeContext } from '../../contexts/ThemeContext';
import { LanguageContext } from '../../contexts/LanguageContext';

import './Education.css'
import EducationCard from './EducationCard';

import { educationData as educationDataFallback } from '../../data/educationData'
import { certificationsData as certificationsDataFallback } from '../../data/certificationsData'
import { useSectionData } from '../../hooks/useSectionData'

function Education() {

    const { theme } = useContext(ThemeContext);
    const { language, t } = useContext(LanguageContext);
    const educationData = useSectionData('education', educationDataFallback);
    const certifications = useSectionData('certifications', certificationsDataFallback);
    return (
        <div className="education" id="resume" style={{backgroundColor: theme.secondary}}>

            <div className="education-body">
                <div className="education-description">
                <span className="education--eyebrow" style={{ color: theme.tertiary }}>{`// formation`}</span>
                <h1 style={{color:theme.primary}}>{t.education.title}</h1>
                    {educationData.map(edu => (
                        <EducationCard
                            key={edu.id}
                            id={edu.id}
                            institution={edu.institution}
                            diploma={edu.diploma}
                            field={edu.field}
                            level={edu.level}
                            specialization={edu.specialization}
                            course={edu.course}
                            startYear={edu.startYear}
                            endYear={edu.endYear}
                        />
                    ))}

                    {certifications && certifications.length > 0 && (
                        <div className="certifications-block">
                            <h3 style={{color: theme.primary}}>{t.education.certificationsTitle}</h3>
                            <ul className="certifications-list">
                                {certifications.map((cert) => (
                                    <li key={cert.id} className="certification-item">
                                        {cert.url ? (
                                            <a href={cert.url} target="_blank" rel="noreferrer" style={{color: theme.tertiary}}>
                                                {cert.title?.[language]}
                                            </a>
                                        ) : (
                                            <span style={{color: theme.tertiary}}>{cert.title?.[language]}</span>
                                        )}
                                        {(cert.issuer || cert.year) && (
                                            <span className="certification-meta" style={{color: theme.tertiary70}}>
                                                {' '}— {[cert.issuer, cert.year].filter(Boolean).join(', ')}
                                            </span>
                                        )}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}
                </div>
                <Zoom>
                    <div className="education-image">
                        <FaGraduationCap style={{ width: '100%', height: 'auto', color: theme.primary }} />
                    </div>
                </Zoom>
            </div>
        </div>
    )
}

export default Education
