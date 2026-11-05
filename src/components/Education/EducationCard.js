import React, { useContext } from 'react';
import { makeStyles } from '@material-ui/core/styles';
import { motion } from 'framer-motion';

import { ThemeContext } from '../../contexts/ThemeContext';
import { LanguageContext } from '../../contexts/LanguageContext';

import eduImgWhite from '../../assets/svg/education/eduImgWhite.svg';
import eduImgBlack from '../../assets/svg/education/eduImgBlack.svg';
import { formatPeriodLabel } from '../../utils/formatPeriod';
import './Education.css';

function EducationCard({ id, institution, diploma, field, level, specialization, course, startYear, endYear }) {
    const { theme } = useContext(ThemeContext);
    const { language } = useContext(LanguageContext);

    const displayStartYear = formatPeriodLabel(startYear, language);
    const displayEndYear = formatPeriodLabel(endYear, language);
    const title = diploma?.[language] || course?.[language] || '';
    const hasExtra = Boolean(level?.[language] || specialization?.[language]);

    const useStyles = makeStyles(() => ({
        educationCard: {
            backgroundColor: theme.secondary70 || theme.secondary,
            borderColor: theme.primary30,
            '&:hover': {
                backgroundColor: theme.secondary50 || theme.secondary,
                borderColor: theme.primary50,
                boxShadow: `0 8px 30px ${theme.primary30}`,
            },
        },
    }));

    const classes = useStyles();

    return (
        <motion.div
            key={id}
            className={`education-card ${classes.educationCard}`}
            initial={{ opacity: 0, x: -24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            whileHover={{ x: 6 }}
        >
            <div className="educard-img" style={{ backgroundColor: theme.primary30, border: `1px solid ${theme.primary50}` }}>
                <img src={theme.type === 'light' ? eduImgBlack : eduImgWhite} alt="" />
            </div>
            <div className="education-details">
                <h6 style={{ color: theme.primary }}>{displayStartYear}-{displayEndYear}</h6>
                <h4 style={{ color: theme.tertiary }}>{title}</h4>
                {field?.[language] && (
                    <h5 className="education-field" style={{ color: theme.tertiary80 }}>{field[language]}</h5>
                )}
                <h5 style={{ color: theme.tertiary80 }}>{institution?.[language]}</h5>
                {hasExtra && (
                    <p className="education-extra" style={{ color: theme.tertiary70 }}>
                        {[level?.[language], specialization?.[language]].filter(Boolean).join(' · ')}
                    </p>
                )}
            </div>
        </motion.div>
    );
}

export default EducationCard;
