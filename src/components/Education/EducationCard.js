import React, { useContext } from 'react';
import { makeStyles } from '@material-ui/core/styles';
import Fade from 'react-reveal/Fade';

import { ThemeContext } from '../../contexts/ThemeContext';
import { LanguageContext } from '../../contexts/LanguageContext';

import eduImgWhite from '../../assets/svg/education/eduImgWhite.svg'
import eduImgBlack from '../../assets/svg/education/eduImgBlack.svg'
import { formatPeriodLabel } from '../../utils/formatPeriod'
import './Education.css'

function EducationCard({ id, institution, diploma, field, level, specialization, course, startYear, endYear }) {

    const { theme } = useContext(ThemeContext);
    const { language } = useContext(LanguageContext);

    const displayStartYear = formatPeriodLabel(startYear, language);
    const displayEndYear = formatPeriodLabel(endYear, language);
    // Falls back to the legacy single "course" field for entries saved before
    // the diploma/field split (hides gracefully instead of showing blank).
    const title = diploma?.[language] || course?.[language] || '';
    const hasExtra = Boolean(level?.[language] || specialization?.[language]);

    const useStyles = makeStyles(() => ({
        educationCard: {
            backgroundColor: theme.secondary70 || theme.secondary,
            borderColor: theme.primary30,
            '&:hover': {
                backgroundColor: theme.secondary50 || theme.secondary,
                borderColor: theme.primary50,
                boxShadow: `0 6px 24px ${theme.primary30}`,
            },
        },
    }));

    const classes = useStyles();

    return (
        <Fade bottom>
            <div key={id} className={`education-card ${classes.educationCard}`} >
                <div className="educard-img" style={{ backgroundColor: theme.primary30, border: `1px solid ${theme.primary50}` }}>
                    <img src={theme.type === 'light' ? eduImgBlack : eduImgWhite} alt="" />
                </div>
                <div className="education-details">
                    <h6 style={{color: theme.primary}}>{displayStartYear}-{displayEndYear}</h6>
                    <h4 style={{color: theme.tertiary}}>{title}</h4>
                    {field?.[language] && (
                        <h5 className="education-field" style={{color: theme.tertiary80}}>{field[language]}</h5>
                    )}
                    <h5 style={{color: theme.tertiary80}}>{institution?.[language]}</h5>
                    {hasExtra && (
                        <p className="education-extra" style={{color: theme.tertiary70}}>
                            {[level?.[language], specialization?.[language]].filter(Boolean).join(' · ')}
                        </p>
                    )}
                </div>
            </div>
        </Fade>
    )
}

export default EducationCard
