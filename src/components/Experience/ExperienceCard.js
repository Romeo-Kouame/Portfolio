import React, { useContext, useState } from 'react';
import { makeStyles } from '@material-ui/core/styles';
import { IoChevronDown } from 'react-icons/io5';
import { motion, AnimatePresence } from 'framer-motion';

import { ThemeContext } from '../../contexts/ThemeContext';
import { LanguageContext } from '../../contexts/LanguageContext';

import expImgWhite from '../../assets/svg/experience/expImgWhite.svg';
import expImgBlack from '../../assets/svg/experience/expImgBlack.svg';
import { formatPeriodLabel } from '../../utils/formatPeriod';

import './Experience.css';

function ExperienceCard({ id, company, jobtitle, startYear, endYear, context, role, responsibilities, technologies, results }) {
    const { theme } = useContext(ThemeContext);
    const { language, t } = useContext(LanguageContext);
    const [expanded, setExpanded] = useState(false);

    const displayStartYear = formatPeriodLabel(startYear, language);
    const displayEndYear = formatPeriodLabel(endYear, language);

    const hasDetails = Boolean(
        context?.[language] || role?.[language] || responsibilities?.[language] ||
        (technologies && technologies.length > 0) || results?.[language]
    );

    const useStyles = makeStyles(() => ({
        experienceCard: {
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
            className={`experience-card ${classes.experienceCard} ${hasDetails ? 'experience-card--expandable' : ''}`}
            initial={{ opacity: 0, x: -24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            whileHover={{ x: 6 }}
        >
            <div className="expcard-img" style={{ backgroundColor: theme.primary30, border: `1px solid ${theme.primary50}` }}>
                <img src={theme.type === 'light' ? expImgBlack : expImgWhite} alt="" />
            </div>
            <div className="experience-details">
                <h6 style={{ color: theme.primary }}>{displayStartYear}-{displayEndYear}</h6>
                <h4 style={{ color: theme.tertiary }}>{jobtitle[language]}</h4>
                <h5 style={{ color: theme.tertiary80 }}>{company}</h5>

                {hasDetails && (
                    <>
                        <button
                            type="button"
                            className="experience-details--toggle"
                            style={{ color: theme.primary }}
                            onClick={() => setExpanded((prev) => !prev)}
                        >
                            {expanded ? t.experience.hideDetails : t.experience.showDetails}
                            <motion.span
                                animate={{ rotate: expanded ? 180 : 0 }}
                                transition={{ duration: 0.2 }}
                                style={{ display: 'inline-flex', marginLeft: 4 }}
                            >
                                <IoChevronDown />
                            </motion.span>
                        </button>

                        <AnimatePresence>
                            {expanded && (
                                <motion.div
                                    className="experience-details--expanded"
                                    initial={{ opacity: 0, height: 0 }}
                                    animate={{ opacity: 1, height: 'auto' }}
                                    exit={{ opacity: 0, height: 0 }}
                                    transition={{ duration: 0.3 }}
                                >
                                    {context?.[language] && (
                                        <p style={{ color: theme.tertiary80 }}>
                                            <strong style={{ color: theme.tertiary }}>{t.experience.context}: </strong>{context[language]}
                                        </p>
                                    )}
                                    {role?.[language] && (
                                        <p style={{ color: theme.tertiary80 }}>
                                            <strong style={{ color: theme.tertiary }}>{t.experience.role}: </strong>{role[language]}
                                        </p>
                                    )}
                                    {responsibilities?.[language] && (
                                        <p style={{ color: theme.tertiary80 }}>
                                            <strong style={{ color: theme.tertiary }}>{t.experience.responsibilities}: </strong>{responsibilities[language]}
                                        </p>
                                    )}
                                    {technologies && technologies.length > 0 && (
                                        <div className="experience-details--tags">
                                            {technologies.map((tech) => (
                                                <span key={tech} className="experience-tag" style={{ borderColor: theme.primary, color: theme.tertiary80 }}>
                                                    {tech}
                                                </span>
                                            ))}
                                        </div>
                                    )}
                                    {results?.[language] && (
                                        <p style={{ color: theme.tertiary80 }}>
                                            <strong style={{ color: theme.tertiary }}>{t.experience.results}: </strong>{results[language]}
                                        </p>
                                    )}
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </>
                )}
            </div>
        </motion.div>
    );
}

export default ExperienceCard;
