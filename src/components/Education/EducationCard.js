import React, { useContext } from 'react';

import { ThemeContext } from '../../contexts/ThemeContext';
import { LanguageContext } from '../../contexts/LanguageContext';

import { formatPeriodLabel } from '../../utils/formatPeriod'
import './Education.css'

function EducationCard({ id, institution, diploma, field, level, specialization, course, startYear, endYear, index = 0 }) {

    const { theme } = useContext(ThemeContext);
    const { language } = useContext(LanguageContext);

    const displayStartYear = formatPeriodLabel(startYear, language);
    const displayEndYear = formatPeriodLabel(endYear, language);
    // Falls back to the legacy single "course" field for entries saved before
    // the diploma/field split (hides gracefully instead of showing blank).
    const title = diploma?.[language] || course?.[language] || '';
    const hasExtra = Boolean(level?.[language] || specialization?.[language]);

    const isCurrent = ['present', 'current', 'en cours'].includes(String(endYear).toLowerCase());
    const status = isCurrent
        ? (language === 'fr' ? 'En cours' : 'In progress')
        : (language === 'fr' ? 'Validé' : 'Completed');
    const cardStyle = {
        backgroundColor: theme.type === 'dark' ? '#111C2D' : '#FFFFFF',
        color: theme.tertiary,
        '--education-delay': `${index * 90}ms`,
        '--education-rotation': `${index % 2 === 0 ? '-1.2deg' : '1deg'}`,
        '--education-accent': theme.primary,
    };

    return (
            <div key={id} className="education-card" style={cardStyle}>
                <div className="education-details">
                    <div className="education-card-topline">
                        <h6 style={{color: theme.tertiary70}}>{displayStartYear} — {displayEndYear}</h6>
                        <span className={`education-status ${isCurrent ? 'is-current' : ''}`}>{status}</span>
                    </div>
                    <h4 style={{color: theme.tertiary}}>{title}</h4>
                    {field?.[language] && (
                        <h5 className="education-field" style={{color: theme.tertiary80}}>{field[language]}</h5>
                    )}
                    <h5 className="education-institution" style={{color: theme.tertiary80}}>{institution?.[language]}</h5>
                    {hasExtra && (
                        <p className="education-extra" style={{color: theme.tertiary70}}>
                            {[level?.[language], specialization?.[language]].filter(Boolean).join(' · ')}
                        </p>
                    )}
                </div>
            </div>
    )
}

export default EducationCard
