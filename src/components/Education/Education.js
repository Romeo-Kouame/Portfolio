import React, { useContext, useState } from 'react';

import { ThemeContext } from '../../contexts/ThemeContext';
import { LanguageContext } from '../../contexts/LanguageContext';

import './Education.css'
import EducationCard from './EducationCard';
import ExperienceCard from '../Experience/ExperienceCard';

import { educationData as educationDataFallback } from '../../data/educationData'
import { certificationsData as certificationsDataFallback } from '../../data/certificationsData'
import { useSectionData } from '../../hooks/useSectionData'
import { experienceData as experienceDataFallback } from '../../data/experienceData'

function Education() {

    const { theme } = useContext(ThemeContext);
    const { language, t } = useContext(LanguageContext);
    const educationData = useSectionData('education', educationDataFallback);
    const certifications = useSectionData('certifications', certificationsDataFallback);
    const experienceData = useSectionData('experiences', experienceDataFallback);
    const [activeTab, setActiveTab] = useState('education');
    const educationYears = educationData.flatMap((item) => [item.startYear, item.endYear])
        .map((value) => String(value || '').match(/\d{4}/)?.[0])
        .filter(Boolean)
        .sort();
    const educationRange = educationYears.length
        ? `${educationYears[0]} → ${educationData.some((item) => ['present', 'current', 'en cours'].includes(String(item.endYear).toLowerCase())) ? (language === 'fr' ? 'Présent' : 'Present') : educationYears[educationYears.length - 1]}`
        : '';
    const experienceYears = experienceData.flatMap((item) => [item.startYear, item.endYear])
        .map((value) => String(value || '').match(/\d{4}/)?.[0])
        .filter(Boolean)
        .sort();
    const experienceRange = experienceYears.length
        ? `${experienceYears[0]} → ${experienceData.some((item) => ['present', 'current', 'en cours'].includes(String(item.endYear).toLowerCase())) ? (language === 'fr' ? 'Présent' : 'Present') : experienceYears[experienceYears.length - 1]}`
        : '';
    return (
        <div className="education qualification" id={activeTab === 'education' ? 'resume' : 'experience'} style={{backgroundColor: theme.secondary}}>
            <div className="qualification-heading">
                <p style={{ color: theme.tertiary70 }}>{language === 'fr' ? 'Mon parcours' : 'My journey'}</p>
                <div className="qualification-title-row">
                    <h1 className="section-title" style={{color:theme.primary}}>{activeTab === 'education' ? t.education.title : t.experience.title}</h1>
                    {(activeTab === 'education' ? educationRange : experienceRange) &&
                        <span className="qualification-period">{activeTab === 'education' ? educationRange : experienceRange}</span>}
                </div>
                <div className="qualification-tabs" role="tablist" aria-label={language === 'fr' ? 'Parcours' : 'Career path'}>
                    {[
                        ['education', t.education.title],
                        ['experience', t.experience.title],
                    ].map(([tab, label]) => (
                        <button key={tab} type="button" role="tab" aria-selected={activeTab === tab}
                            className={activeTab === tab ? 'qualification-tab is-active' : 'qualification-tab'}
                            onClick={() => setActiveTab(tab)}
                            style={activeTab === tab ? { backgroundColor: theme.primary, color: theme.type === 'light' ? '#FFFFFF' : '#0B1220' } : { color: theme.tertiary70 }}>
                            {label}
                        </button>
                    ))}
                </div>
            </div>
            <div className="qualification-content" role="tabpanel">
                {activeTab === 'education' ? (
                  <div className="education-description">
                    {educationData.map((edu, index) => (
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
                            index={index}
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
                ) : (
                    <div className="experience-timeline qualification-timeline">
                        <div className="experience-timeline--line" style={{ backgroundColor: theme.primary30 }} />
                        {experienceData.map((exp, index) => (
                            <div className="experience-timeline--item" key={exp.id} style={{ '--education-delay': `${index * 90}ms` }}>
                                <span className="experience-timeline--dot" style={{ backgroundColor: theme.primary, boxShadow: `0 0 0 4px ${theme.primary30}` }} />
                                <ExperienceCard {...exp} index={index} />
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    )
}

export default Education
