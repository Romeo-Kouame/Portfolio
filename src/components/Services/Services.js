import React,{useContext} from 'react';

import { ThemeContext } from '../../contexts/ThemeContext';
import { LanguageContext } from '../../contexts/LanguageContext';

import { servicesData as servicesDataFallback, serviceIcons } from '../../data/servicesData';

import './Services.css'
import SingleService from './SingleService/SingleService';
import { useSectionData } from '../../hooks/useSectionData';

function Services() {

    const { theme } = useContext(ThemeContext);
    const { language, t } = useContext(LanguageContext);
    const servicesData = useSectionData('services', servicesDataFallback);
    return (
        <>
            {servicesData.length > 0 && (
                <div className="services" id="services" style={{backgroundColor:theme.secondary}}>
                    <div className="services-header">
                        <span className="services--eyebrow" style={{ color: theme.tertiary }}>{`// expertises`}</span>
                        <h1 style={{color: theme.primary}}>{t.services.title}</h1>
                    </div>
                    <div className="services-body">
                        <p style={{color:theme.tertiary80}}>
                            {t.services.intro}
                        </p>
                        <div className="services-bodycontainer">
                            {servicesData.map(services => (
                                <SingleService
                                key={services.id}
                                id={services.id}
                                title={services.title[language]}
                                icon={serviceIcons[services.id]}
                                iconUrl={services.iconUrl}/>
                            ))}
                        </div>
                    </div>
                </div>
            )}
       </>
    )
}

export default Services
