import one from '../assets/svg/projects/one.svg'
import two from '../assets/svg/projects/two.svg'
import three from '../assets/svg/projects/three.svg'
import four from '../assets/svg/projects/four.svg'
import five from '../assets/svg/projects/five.svg'
import six from '../assets/svg/projects/six.svg'
import seven from '../assets/svg/projects/seven.svg'
import eight from '../assets/svg/projects/eight.svg'
import nine from '../assets/svg/projects/nine.svg'

const githubProfile = 'https://github.com/RomeoKouame'

export const projectsData = [
    {
        id: 1,
        projectName: 'AUKAZ',
        projectDesc: {
            fr: 'Plateforme de petites annonces automobiles pour vendre, acheter, comparer et estimer un véhicule.',
            en: 'A classified-ads platform for selling, buying, comparing and estimating vehicles.',
        },
        tags: ['Marketplace', 'Automobile'],
        code: githubProfile,
        demo: githubProfile,
        imageUrl:one
    },
    {
        id: 2,
        projectName: 'ERP / CRM Multi-tenant',
        projectDesc: {
            fr: 'Plateforme de gestion d\'entreprise (clients, ventes, RH, finance, stock) pensée pour héberger plusieurs entreprises.',
            en: 'A business management platform (clients, sales, HR, finance, stock) designed to host multiple companies.',
        },
        tags: ['SaaS', 'Multi-tenant'],
        code: githubProfile,
        demo: githubProfile,
        imageUrl:two
    },
    {
        id: 3,
        projectName: 'ELEPHANT Santé',
        projectDesc: {
            fr: 'Prise de rendez-vous, recherche de médecins, téléconsultation et rappels SMS pour l\'accès aux soins.',
            en: 'Appointment booking, doctor search, teleconsultation and SMS reminders for healthcare access.',
        },
        tags: ['HealthTech'],
        code: githubProfile,
        demo: githubProfile,
        imageUrl:three
    },
    {
        id: 4,
        projectName: 'DocOnline',
        projectDesc: {
            fr: 'Plateforme de téléconsultation médicale : prise de rendez-vous, architecture MVC, API REST sécurisée par JWT et gestion multi-rôles (médecin/patient/admin).',
            en: 'Medical teleconsultation platform: appointment booking, MVC architecture, JWT-secured REST API and multi-role management (doctor/patient/admin).',
        },
        tags: ['Laravel', 'React JS', 'MySQL', 'JWT'],
        code: githubProfile,
        demo: githubProfile,
        imageUrl:four
    },
    {
        id: 5,
        projectName: 'EDU-CI',
        projectDesc: {
            fr: 'Plateforme d\'apprentissage en micro-learning pour la préparation au BEPC et au BAC.',
            en: 'Micro-learning platform to help students prepare for the BEPC and BAC exams.',
        },
        tags: ['EdTech'],
        code: githubProfile,
        demo: githubProfile,
        imageUrl:five
    },
    {
        id: 6,
        projectName: 'CINEDROME',
        projectDesc: {
            fr: 'Plateforme de streaming vidéo adaptée au contexte africain.',
            en: 'A video streaming platform adapted to the African context.',
        },
        tags: ['Streaming'],
        code: githubProfile,
        demo: githubProfile,
        imageUrl:six
    },
    {
        id: 7,
        projectName: 'SIRAWAY',
        projectDesc: {
            fr: 'Gestion électronique des documents et des courriers (GED/GEC).',
            en: 'Electronic document and mail management system (EDM/EMM).',
        },
        tags: ['GED', 'GEC'],
        code: githubProfile,
        demo: githubProfile,
        imageUrl:seven
    },
    {
        id: 8,
        projectName: 'Portfolio Full Stack v2',
        projectDesc: {
            fr: 'Backend Django avec API REST, formulaire de contact et notifications e-mail (Gmail SMTP). Mode clair/sombre, déploiement sur Render.com.',
            en: 'Django backend with a REST API, contact form and email notifications (Gmail SMTP). Light/dark mode, deployed on Render.com.',
        },
        tags: ['Django', 'Tailwind CSS', 'Render.com'],
        code: githubProfile,
        demo: githubProfile,
        imageUrl:eight
    },
    {
        id: 9,
        projectName: 'Site Institutionnel — Mission Les Amis du Christ',
        projectDesc: {
            fr: 'Site vitrine pour actualités communautaires, événements et ressources spirituelles. Interface responsive et accessible.',
            en: 'Showcase site for community news, events and spiritual resources. Responsive, accessible interface.',
        },
        tags: ['Django', 'PostgreSQL', 'Tailwind CSS'],
        code: githubProfile,
        demo: githubProfile,
        imageUrl:nine
    },
]

// Real projects from Roméo Kouamé's CV and portfolio brief.
// GitHub username is a placeholder ("à confirmer" in the source brief) —
// update `githubProfile` above, and per-project `code`/`demo` links, with real repo/demo URLs.
