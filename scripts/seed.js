// One-time (or repeatable) seed script: pushes the site's current default
// content into the database, for every section not yet saved there.
// Usage: DATABASE_URL=postgres://... node scripts/seed.js
// (Run `vercel env pull .env.local` first if using Vercel Postgres/Neon.)
require('dotenv').config({ path: '.env.local' });
require('dotenv').config();

const { getSection, setSection } = require('../api/_lib/db');

const seedData = {
    header: {
        name: 'Roméo Kouamé',
        title: {
            fr: 'Développeur Full Stack — Big Data & IA',
            en: 'Full-Stack Developer — Big Data & AI',
        },
        description: {
            fr: "Développeur Full Stack en fin de Master Big Data & IA, spécialisé dans la conception d'applications web scalables (Laravel, Django, React, Angular). Je transforme les besoins métier en solutions techniques performantes, avec rigueur technique et une forte capacité de collaboration.",
            en: "Full-Stack Developer finishing a Master's in Big Data & AI, specialized in designing scalable web applications (Laravel, Django, React, Angular). I turn business needs into high-performing technical solutions, combining technical rigor with strong collaboration skills.",
        },
        photoUrl: '',
        resumeUrl: '',
        availabilityStatus: 'available',
        availabilityLabel: {
            fr: 'Disponible pour un stage / CDI',
            en: 'Available for internship / full-time roles',
        },
    },
    about: {
        title: { fr: 'Qui je suis', en: 'Who I am' },
        description1: {
            fr: "Je m'appelle Roméo Kouamé, développeur Full Stack basé à Abidjan, Côte d'Ivoire, actuellement en Master Big Data & Intelligence Artificielle à l'ESATIC. Je conçois des applications web scalables avec Laravel, Django, React et Angular.",
            en: "My name is Roméo Kouamé, a Full-Stack developer based in Abidjan, Côte d'Ivoire, currently pursuing a Master's in Big Data & Artificial Intelligence at ESATIC. I build scalable web applications with Laravel, Django, React and Angular.",
        },
        description2: {
            fr: "Je suis passionné par la transformation des besoins métier en solutions techniques performantes : je combine rigueur technique et forte capacité de collaboration pour livrer des projets à fort impact, du backend à l'interface utilisateur.",
            en: "I'm passionate about turning business needs into high-performing technical solutions: I combine technical rigor with strong collaboration skills to deliver high-impact projects, from the backend to the user interface.",
        },
        photoUrl: '',
    },
    contactInfo: {
        email: 'kouameromeo962@gmail.com',
        phone: '+2250798419730',
        address: { fr: "Abidjan, Côte d'Ivoire", en: 'Abidjan, Ivory Coast' },
        github: 'https://github.com/RomeoKouame',
        linkedIn: 'https://www.linkedin.com/in/romeo-kouame',
        whatsapp: 'https://wa.me/2250798419730',
        facebook: '',
        instagram: '',
        twitter: '',
        youtube: '',
        blogger: '',
        medium: '',
        stackOverflow: '',
        codepen: '',
        reddit: '',
        gitlab: '',
        sheetAPI: '',
    },
    skills: [
        { id: 1, name: 'Laravel', iconUrl: '', category: 'Backend' },
        { id: 2, name: 'PHP', iconUrl: '', category: 'Backend' },
        { id: 3, name: 'Django', iconUrl: '', category: 'Backend' },
        { id: 4, name: 'Python', iconUrl: '', category: 'Data & IA' },
        { id: 5, name: 'React', iconUrl: '', category: 'Frontend' },
        { id: 6, name: 'Angular', iconUrl: '', category: 'Frontend' },
        { id: 7, name: 'Javascript', iconUrl: '', category: 'Frontend' },
        { id: 8, name: 'MySQL', iconUrl: '', category: 'Database' },
        { id: 9, name: 'PostgreSQL', iconUrl: '', category: 'Database' },
        { id: 10, name: 'Git', iconUrl: '', category: 'DevOps/Cloud' },
    ],
    experiences: [
        {
            id: 1,
            company: 'SAID',
            jobtitle: { fr: 'Développeur Web & Mobile', en: 'Web & Mobile Developer' },
            startYear: '2026',
            endYear: 'Present',
        },
        {
            id: 2,
            company: 'KW Legal et Technologie',
            jobtitle: { fr: 'Développeur', en: 'Developer' },
            startYear: 'Juin 2025',
            endYear: 'Sept 2025',
        },
        {
            id: 3,
            company: 'Mandigo',
            jobtitle: { fr: 'Développeur', en: 'Developer' },
            startYear: 'Sept 2022',
            endYear: 'Jan 2023',
        },
        {
            id: 4,
            company: 'Hôpital Général de Katiola (EPHR)',
            jobtitle: { fr: 'Stagiaire en développement', en: 'Development Intern' },
            startYear: '2022',
            endYear: '2023',
        },
    ],
    education: [
        {
            id: 1,
            diploma: { fr: 'Master', en: "Master's" },
            field: { fr: 'Big Data & Intelligence Artificielle', en: 'Big Data & Artificial Intelligence' },
            institution: { fr: 'ESATIC, Abidjan', en: 'ESATIC, Abidjan' },
            level: { fr: 'Bac+5', en: 'Bac+5' },
            specialization: { fr: '', en: '' },
            startYear: '2025',
            endYear: 'Present',
        },
        {
            id: 2,
            diploma: { fr: 'Licence', en: 'Bachelor' },
            field: {
                fr: "Développement d'Applications & Systèmes d'Information",
                en: 'Application Development & Information Systems',
            },
            institution: { fr: 'ESATIC, Abidjan', en: 'ESATIC, Abidjan' },
            level: { fr: 'Bac+3', en: 'Bac+3' },
            specialization: { fr: '', en: '' },
            startYear: '2022',
            endYear: '2025',
        },
        {
            id: 3,
            diploma: { fr: 'BTS Informatique', en: 'BTS in Computer Science' },
            field: { fr: "Développement d'Applications", en: 'Application Development' },
            institution: { fr: 'EPCT, Bouaké', en: 'EPCT, Bouaké' },
            level: { fr: 'Bac+2', en: 'Bac+2' },
            specialization: { fr: '', en: '' },
            startYear: '2020',
            endYear: '2022',
        },
        {
            id: 4,
            diploma: { fr: 'Baccalauréat', en: 'High School Diploma' },
            field: { fr: '', en: '' },
            institution: { fr: 'Lycée Moderne G. O. Koné, Katiola', en: 'Lycée Moderne G. O. Koné, Katiola' },
            level: { fr: '', en: '' },
            specialization: { fr: '', en: '' },
            startYear: '2019',
            endYear: '2020',
        },
    ],
    projects: [
        {
            id: 1,
            projectName: 'AUKAZ',
            projectDesc: {
                fr: 'Plateforme de petites annonces automobiles pour vendre, acheter, comparer et estimer un véhicule.',
                en: 'A classified-ads platform for selling, buying, comparing and estimating vehicles.',
            },
            tags: ['Marketplace', 'Automobile'],
            code: 'https://github.com/RomeoKouame',
            demo: 'https://github.com/RomeoKouame',
            imageUrl: '',
        },
        {
            id: 2,
            projectName: 'ERP / CRM Multi-tenant',
            projectDesc: {
                fr: "Plateforme de gestion d'entreprise (clients, ventes, RH, finance, stock) pensée pour héberger plusieurs entreprises.",
                en: 'A business management platform (clients, sales, HR, finance, stock) designed to host multiple companies.',
            },
            tags: ['SaaS', 'Multi-tenant'],
            code: 'https://github.com/RomeoKouame',
            demo: 'https://github.com/RomeoKouame',
            imageUrl: '',
        },
        {
            id: 3,
            projectName: 'ELEPHANT Santé',
            projectDesc: {
                fr: "Prise de rendez-vous, recherche de médecins, téléconsultation et rappels SMS pour l'accès aux soins.",
                en: 'Appointment booking, doctor search, teleconsultation and SMS reminders for healthcare access.',
            },
            tags: ['HealthTech'],
            code: 'https://github.com/RomeoKouame',
            demo: 'https://github.com/RomeoKouame',
            imageUrl: '',
        },
        {
            id: 4,
            projectName: 'DocOnline',
            projectDesc: {
                fr: 'Plateforme de téléconsultation médicale : prise de rendez-vous, architecture MVC, API REST sécurisée par JWT et gestion multi-rôles (médecin/patient/admin).',
                en: 'Medical teleconsultation platform: appointment booking, MVC architecture, JWT-secured REST API and multi-role management (doctor/patient/admin).',
            },
            tags: ['Laravel', 'React JS', 'MySQL', 'JWT'],
            code: 'https://github.com/RomeoKouame',
            demo: 'https://github.com/RomeoKouame',
            imageUrl: '',
        },
        {
            id: 5,
            projectName: 'EDU-CI',
            projectDesc: {
                fr: "Plateforme d'apprentissage en micro-learning pour la préparation au BEPC et au BAC.",
                en: 'Micro-learning platform to help students prepare for the BEPC and BAC exams.',
            },
            tags: ['EdTech'],
            code: 'https://github.com/RomeoKouame',
            demo: 'https://github.com/RomeoKouame',
            imageUrl: '',
        },
        {
            id: 6,
            projectName: 'CINEDROME',
            projectDesc: {
                fr: 'Plateforme de streaming vidéo adaptée au contexte africain.',
                en: 'A video streaming platform adapted to the African context.',
            },
            tags: ['Streaming'],
            code: 'https://github.com/RomeoKouame',
            demo: 'https://github.com/RomeoKouame',
            imageUrl: '',
        },
        {
            id: 7,
            projectName: 'SIRAWAY',
            projectDesc: {
                fr: 'Gestion électronique des documents et des courriers (GED/GEC).',
                en: 'Electronic document and mail management system (EDM/EMM).',
            },
            tags: ['GED', 'GEC'],
            code: 'https://github.com/RomeoKouame',
            demo: 'https://github.com/RomeoKouame',
            imageUrl: '',
        },
        {
            id: 8,
            projectName: 'Portfolio Full Stack v2',
            projectDesc: {
                fr: 'Backend Django avec API REST, formulaire de contact et notifications e-mail (Gmail SMTP). Mode clair/sombre, déploiement sur Render.com.',
                en: 'Django backend with a REST API, contact form and email notifications (Gmail SMTP). Light/dark mode, deployed on Render.com.',
            },
            tags: ['Django', 'Tailwind CSS', 'Render.com'],
            code: 'https://github.com/RomeoKouame',
            demo: 'https://github.com/RomeoKouame',
            imageUrl: '',
        },
        {
            id: 9,
            projectName: 'Site Institutionnel — Mission Les Amis du Christ',
            projectDesc: {
                fr: 'Site vitrine pour actualités communautaires, événements et ressources spirituelles. Interface responsive et accessible.',
                en: 'Showcase site for community news, events and spiritual resources. Responsive, accessible interface.',
            },
            tags: ['Django', 'PostgreSQL', 'Tailwind CSS'],
            code: 'https://github.com/RomeoKouame',
            demo: 'https://github.com/RomeoKouame',
            imageUrl: '',
        },
    ],
    services: [
        { id: 1, title: { fr: 'Développement Web', en: 'Web Development' }, iconUrl: '' },
        { id: 2, title: { fr: 'Développement Backend', en: 'Backend Development' }, iconUrl: '' },
        { id: 3, title: { fr: 'API REST', en: 'REST APIs' }, iconUrl: '' },
        { id: 4, title: { fr: 'Conception de bases de données', en: 'Database Design' }, iconUrl: '' },
        { id: 5, title: { fr: 'Applications mobiles', en: 'Mobile Apps' }, iconUrl: '' },
        {
            id: 6,
            title: {
                fr: 'Mise en forme de mémoire (BTS, Licence, Master, Doctorat...)',
                en: 'Thesis & Dissertation Formatting (BTS, Bachelor, Master, PhD...)',
            },
            iconUrl: '',
        },
        { id: 7, title: { fr: 'Coiffure', en: 'Hairdressing' }, iconUrl: '' },
    ],
    languages: [],
    hobbies: [],
    certifications: [],
    theme: { paletteName: 'orange' },
};

async function seed() {
    for (const [key, value] of Object.entries(seedData)) {
        const existing = await getSection(key);
        if (existing !== null) {
            console.log(`- ${key}: déjà présent, ignoré (utilise l'admin pour modifier).`);
            continue;
        }
        await setSection(key, value);
        console.log(`✓ ${key}: seedé.`);
    }
    console.log('Terminé.');
}

seed().catch((err) => {
    console.error('Échec du seed:', err.message);
    process.exit(1);
});
