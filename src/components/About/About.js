import React, { useContext } from 'react';

import './About.css';
import { ThemeContext } from '../../contexts/ThemeContext';
import { LanguageContext } from '../../contexts/LanguageContext';
import { aboutData as aboutDataFallback } from '../../data/aboutData'
import { experienceData as experienceDataFallback } from '../../data/experienceData'
import { languagesData as languagesDataFallback } from '../../data/languagesData'
import { hobbiesData as hobbiesDataFallback } from '../../data/hobbiesData'
import { useSectionData } from '../../hooks/useSectionData'

// Derived from experience entries at render time (never manually entered) so
// it can't go stale when a new job is added via the admin.
function computeYearsOfExperience(experiences) {
    const years = (experiences || [])
        .map((exp) => {
            const match = String(exp.startYear).match(/\d{4}/);
            return match ? parseInt(match[0], 10) : null;
        })
        .filter((y) => y !== null);
    if (years.length === 0) return null;
    const earliest = Math.min(...years);
    return Math.max(1, new Date().getFullYear() - earliest);
}

function About() {

    const { theme } = useContext(ThemeContext);
    const { language, t } = useContext(LanguageContext);
    const aboutData = useSectionData('about', aboutDataFallback);
    const experiences = useSectionData('experiences', experienceDataFallback);
    const languages = useSectionData('languages', languagesDataFallback);
    const hobbies = useSectionData('hobbies', hobbiesDataFallback);
    const yearsOfExperience = computeYearsOfExperience(experiences);
    return (
        <div className="about" id="about" style={{backgroundColor: theme.secondary}}>
            <div className="line-styling">
              <div className="style-circle" style={{backgroundColor: theme.primary}}></div>
              <div className="style-circle" style={{backgroundColor: theme.primary}}></div>
              <div className="style-line" style={{backgroundColor: theme.primary}}></div>
            </div>
            <div className="about-body">
                <div className="about-description">
                    <h2 style={{color: theme.primary}}>{aboutData.title[language]}</h2>
                    <p style={{color:theme.tertiary80}}>{aboutData.description1[language]}<br/><br/>{aboutData.description2[language]}</p>

                    {(yearsOfExperience || (languages && languages.length > 0) || (hobbies && hobbies.length > 0)) && (
                        <div className="about-extra">
                            {yearsOfExperience && (
                                <div className="about-stat">
                                    <span className="about-stat--number" style={{color: theme.primary}}>{yearsOfExperience}+</span>
                                    <span className="about-stat--label" style={{color: theme.tertiary80}}>{t.about.yearsExperienceSuffix}</span>
                                </div>
                            )}

                            {languages && languages.length > 0 && (
                                <div className="about-block">
                                    <h4 style={{color: theme.primary}}>{t.about.languagesTitle}</h4>
                                    <ul className="about-list">
                                        {languages.map((lang) => (
                                            <li key={lang.id} style={{color: theme.tertiary80}}>
                                                {lang.name?.[language]}{lang.level?.[language] ? ` — ${lang.level[language]}` : ''}
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            )}

                            {hobbies && hobbies.length > 0 && (
                                <div className="about-block">
                                    <h4 style={{color: theme.primary}}>{t.about.hobbiesTitle}</h4>
                                    <div className="about-tags">
                                        {hobbies.map((hobby) => (
                                            <span
                                                className="about-tag"
                                                key={hobby.id}
                                                style={{borderColor: theme.primary, color: theme.tertiary80}}
                                            >
                                                {hobby.label?.[language]}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    )}
                </div>
                <div className="about-img">
                    <img
                        src={aboutData.photoUrl ? aboutData.photoUrl : (aboutData.image === 1 ? theme.aboutimg1 : theme.aboutimg2)}
                        alt=""
                    />
                </div>
            </div>
        </div>

    )
}

export default About
