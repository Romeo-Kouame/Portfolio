import resume from '../assets/pdf/resume.pdf'
import profilImage from '../assets/images/profil.jpeg'

export const headerData = {
    name: 'Adjoussou Roméo Kouamé',
    tagline: {
        fr: 'Du besoin métier au logiciel en production.',
        en: 'From business need to software in production.',
    },
    title: {
        fr: 'Développeur Full-Stack web et mobile — Big Data & IA',
        en: 'Full-Stack Web & Mobile Developer — Big Data & AI',
    },
    description: {
        fr: "Développeur Full-Stack web et mobile, spécialisé en Big Data et Intelligence Artificielle (Master 2, ESATIC). Je pars d'un besoin métier, je conçois l'architecture, puis je développe et déploie la solution.",
        en: "Full-stack web and mobile developer specialising in Big Data and Artificial Intelligence (Master's, ESATIC). I start from a business need, design the architecture, then build and ship the solution.",
    },
    photoUrl: profilImage,
    resumeUrl: resume,
    availabilityStatus: 'available',
    availabilityLabel: {
        fr: 'En poste chez SAID, ouvert aux opportunités (CDI et missions freelance)',
        en: 'Employed at SAID, open to opportunities (full-time roles and freelance work)',
    },
}
