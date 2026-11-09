import React,{useContext} from 'react';

import { ThemeContext } from '../../contexts/ThemeContext';
import { LanguageContext } from '../../contexts/LanguageContext';

import { servicesData as servicesDataFallback, serviceIcons } from '../../data/servicesData';

import './Services.css'
import SingleService from './SingleService/SingleService';
import { useSectionData } from '../../hooks/useSectionData';
import { siteCopyFallback } from '../../data/siteCopyData';

function Services() {

    const { theme } = useContext(ThemeContext);
    const { language, t } = useContext(LanguageContext);
    const servicesData = useSectionData('services', servicesDataFallback);
    const siteCopy = useSectionData('siteCopy', siteCopyFallback);
    const serviceDescriptions = {
        1: { fr: 'Conception et réalisation de sites et applications web adaptés aux besoins du projet.', en: 'Design and development of websites and web applications tailored to project needs.' },
        2: { fr: 'Développement de la logique métier, des traitements et des fonctionnalités côté serveur.', en: 'Development of business logic, processing and server-side features.' },
        3: { fr: 'Création d’API REST pour connecter les applications et exposer leurs fonctionnalités.', en: 'Creation of REST APIs to connect applications and expose their features.' },
        4: { fr: 'Modélisation et structuration de bases de données fiables et adaptées aux usages.', en: 'Modeling and structuring reliable databases suited to their use cases.' },
    };
    const visibleServices = servicesData.filter((service) => {
        const names = `${service.title?.fr || ''} ${service.title?.en || ''}`.toLowerCase();
        return !/(coiffure|hairdress|mise en forme de m|thesis|dissertation)/.test(names);
    });
    return (
        <>
            {visibleServices.length > 0 && (
                <div className="services" id="services" style={{backgroundColor:theme.secondary}}>
                    <div className="services-header">
                        <h1 className="section-title" style={{color: theme.primary}}>{t.services.title}</h1>
                    </div>
                    <div className="services-body">
                        <p style={{color:theme.tertiary80}}>
                            {siteCopy.servicesIntro?.[language] || t.services.intro}
                        </p>
                        <div className="services-bodycontainer">
                            {visibleServices.map((services, index) => (
                                <SingleService
                                key={services.id}
                                id={services.id}
                                title={services.title[language]}
                                description={services.description?.[language] || serviceDescriptions[services.id]?.[language]}
                                index={index}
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
