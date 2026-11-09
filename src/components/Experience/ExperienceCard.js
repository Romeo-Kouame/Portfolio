import React, { useContext, useState } from 'react';
import { IoChevronDown } from 'react-icons/io5';

import { ThemeContext } from '../../contexts/ThemeContext';
import { LanguageContext } from '../../contexts/LanguageContext';

import { formatPeriodLabel } from '../../utils/formatPeriod'

import './Experience.css'

function ExperienceCard({id, company, jobtitle, startYear, endYear, context, role, responsibilities, technologies, results, index = 0}) {

    const { theme } = useContext(ThemeContext);
    const { language, t } = useContext(LanguageContext);
    const [expanded, setExpanded] = useState(false);

    const displayStartYear = formatPeriodLabel(startYear, language);
    const displayEndYear = formatPeriodLabel(endYear, language);

    const hasDetails = Boolean(
        context?.[language] || role?.[language] || responsibilities?.[language] ||
        (technologies && technologies.length > 0) || results?.[language]
    );

    const cardStyle = {
        backgroundColor: theme.type === 'dark' ? '#111C2D' : '#FFFFFF',
        '--education-delay': `${index * 90}ms`,
        '--education-rotation': `${index % 2 === 0 ? '-1.2deg' : '1deg'}`,
        '--education-accent': theme.primary,
    };

    return (
            <div key={id} className={`experience-card ${hasDetails ? 'experience-card--expandable' : ''}`} style={cardStyle}>
                <div className="experience-details">
                    <h6 style={{color: theme.tertiary70}}>{displayStartYear} — {displayEndYear}</h6>
                    <h4 style={{color: theme.tertiary}}>{jobtitle[language]}</h4>
                    <h5 style={{color: theme.tertiary80}}>{company}</h5>

                    {hasDetails && (
                        <>
                            <button
                                type="button"
                                className="experience-details--toggle"
                                style={{ color: theme.primary }}
                                onClick={() => setExpanded((prev) => !prev)}
                            >
                                {expanded ? t.experience.hideDetails : t.experience.showDetails}
                                <IoChevronDown className={expanded ? 'experience-details--toggle-open' : ''} />
                            </button>

                            {expanded && (
                                <div className="experience-details--expanded">
                                    {context?.[language] && (
                                        <p style={{color: theme.tertiary80}}><strong style={{color: theme.tertiary}}>{t.experience.context}: </strong>{context[language]}</p>
                                    )}
                                    {role?.[language] && (
                                        <p style={{color: theme.tertiary80}}><strong style={{color: theme.tertiary}}>{t.experience.role}: </strong>{role[language]}</p>
                                    )}
                                    {responsibilities?.[language] && (
                                        <p style={{color: theme.tertiary80}}><strong style={{color: theme.tertiary}}>{t.experience.responsibilities}: </strong>{responsibilities[language]}</p>
                                    )}
                                    {technologies && technologies.length > 0 && (
                                        <div className="experience-details--tags">
                                            {technologies.map((tech) => (
                                                <span key={tech} className="experience-tag" style={{borderColor: theme.primary, color: theme.tertiary80}}>{tech}</span>
                                            ))}
                                        </div>
                                    )}
                                    {results?.[language] && (
                                        <p style={{color: theme.tertiary80}}><strong style={{color: theme.tertiary}}>{t.experience.results}: </strong>{results[language]}</p>
                                    )}
                                </div>
                            )}
                        </>
                    )}
                </div>
            </div>
    )
}

export default ExperienceCard
