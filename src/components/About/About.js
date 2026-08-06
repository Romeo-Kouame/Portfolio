import React, { useContext } from 'react';

import './About.css';
import { ThemeContext } from '../../contexts/ThemeContext';
import { LanguageContext } from '../../contexts/LanguageContext';
import { aboutData as aboutDataFallback } from '../../data/aboutData'
import { useSectionData } from '../../hooks/useSectionData'



function About() {

    const { theme } = useContext(ThemeContext);
    const { language } = useContext(LanguageContext);
    const aboutData = useSectionData('about', aboutDataFallback);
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
