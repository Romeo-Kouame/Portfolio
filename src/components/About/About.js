import React, { useContext } from 'react';
import { motion } from 'framer-motion';

import './About.css';
import { ThemeContext } from '../../contexts/ThemeContext';
import { LanguageContext } from '../../contexts/LanguageContext';
import { aboutData as aboutDataFallback } from '../../data/aboutData';
import { experienceData as experienceDataFallback } from '../../data/experienceData';
import { languagesData as languagesDataFallback } from '../../data/languagesData';
import { hobbiesData as hobbiesDataFallback } from '../../data/hobbiesData';
import { useSectionData } from '../../hooks/useSectionData';
import { computeYearsOfExperience, formatDuration } from '../../utils/experienceDuration';
import { getLanguageLevelLabel } from '../../data/languageLevels';

function About() {
    const { theme } = useContext(ThemeContext);
    const { language, t } = useContext(LanguageContext);
    const aboutData = useSectionData('about', aboutDataFallback);
    const experiences = useSectionData('experiences', experienceDataFallback);
    const languages = useSectionData('languages', languagesDataFallback);
    const hobbies = useSectionData('hobbies', hobbiesDataFallback);
    const yearsOfExperience = computeYearsOfExperience(experiences);

    return (
        <div className="about" id="about" style={{ backgroundColor: theme.secondary }}>
            <div className="line-styling">
                <div className="style-circle" style={{ backgroundColor: theme.primary }}></div>
                <div className="style-line" style={{ backgroundColor: theme.primary }}></div>
                <div className="style-circle" style={{ backgroundColor: theme.primary }}></div>
            </div>
            <div className="about-body">
                <motion.div
                    className="about-description"
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "-60px" }}
                    transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                >
                    <span className="about--eyebrow" style={{ color: theme.tertiary }}>{`// à propos`}</span>
                    <h2 style={{ color: theme.primary }}>{aboutData.title[language]}</h2>
                    <p style={{ color: theme.tertiary80 }}>
                        {aboutData.description1[language]}<br /><br />{aboutData.description2[language]}
                    </p>

                    {(yearsOfExperience || (languages && languages.length > 0) || (hobbies && hobbies.length > 0)) && (
                        <div className="about-extra" style={{ borderTopColor: theme.primary30 }}>
                            {yearsOfExperience && (
                                <motion.div
                                    className="about-stat"
                                    whileHover={{ scale: 1.05 }}
                                    transition={{ duration: 0.2 }}
                                >
                                    <span className="about-stat--number" style={{ color: theme.primary }}>
                                        {formatDuration(yearsOfExperience, language)}
                                    </span>
                                    <span className="about-stat--label" style={{ color: theme.tertiary80 }}>
                                        {t.about.yearsExperienceSuffix}
                                    </span>
                                </motion.div>
                            )}

                            {languages && languages.length > 0 && (
                                <div className="about-block">
                                    <h4 style={{ color: theme.primary }}>{t.about.languagesTitle}</h4>
                                    <ul className="about-list">
                                        {languages.map((lang) => (
                                            <li key={lang.id} style={{ color: theme.tertiary80 }}>
                                                {lang.name?.[language]}{lang.level ? ` — ${getLanguageLevelLabel(lang.level, language)}` : ''}
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            )}

                            {hobbies && hobbies.length > 0 && (
                                <div className="about-block">
                                    <h4 style={{ color: theme.primary }}>{t.about.hobbiesTitle}</h4>
                                    <div className="about-tags">
                                        {hobbies.map((hobby) => (
                                            <motion.span
                                                className="about-tag"
                                                key={hobby.id}
                                                style={{ borderColor: theme.primary50, color: theme.tertiary80, backgroundColor: theme.secondary70 }}
                                                whileHover={{ scale: 1.08, borderColor: theme.primary, color: theme.primary }}
                                                transition={{ duration: 0.15 }}
                                            >
                                                {hobby.label?.[language]}
                                            </motion.span>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    )}
                </motion.div>
                <motion.div
                    className="about-img"
                    initial={{ opacity: 0, scale: 0.95, x: 20 }}
                    whileInView={{ opacity: 1, scale: 1, x: 0 }}
                    viewport={{ once: true, margin: "-60px" }}
                    transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1], delay: 0.1 }}
                >
                    <motion.img
                        src={aboutData.photoUrl ? aboutData.photoUrl : (aboutData.image === 1 ? theme.aboutimg1 : theme.aboutimg2)}
                        alt=""
                        animate={{ y: [0, -8, 0] }}
                        transition={{ repeat: Infinity, duration: 6, ease: 'easeInOut' }}
                    />
                </motion.div>
            </div>
        </div>
    );
}

export default About;
