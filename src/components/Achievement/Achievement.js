import React, { useContext} from 'react';

import './Achievement.css';
import { ThemeContext } from '../../contexts/ThemeContext';
import { achievementData as achievementFallback } from '../../data/achievementData'
import { useSectionData } from '../../hooks/useSectionData';
import { LanguageContext } from '../../contexts/LanguageContext';
import AchievementCard from './AchievementCard';

function Achievement() {

    const { theme } = useContext(ThemeContext);
    const { language, t } = useContext(LanguageContext);
    const achievements = useSectionData('achievements', achievementFallback.achievements);
    return (
        <>
            {achievements.length > 0 && (
                <div className="achievement" id="achievement" style={{backgroundColor: theme.secondary}}>
                <div className="achievement-body">
                    <h1 className="section-title" style={{color: theme.primary}}>{t.achievements.title}</h1>
                </div>
                <div className="achievement-cards">
                    {achievements.map(achieve => (
                        <AchievementCard 
                        key={achieve.id}
                        id={achieve.id}
                        title={achieve.title?.[language] || achieve.title}
                        details={achieve.details?.[language] || achieve.details}
                        date={achieve.date}
                        field={achieve.field}
                        image={achieve.image}/>
                    ))}
                </div>
            </div>
            )}
        </>
    )
}

export default Achievement
