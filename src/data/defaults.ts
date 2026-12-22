// Default content, shown while the database is empty or unreachable, and
// imported into it by `npm run seed` or from /admin. Real facts only:
// links, statuses and figures stay empty until they are confirmed.
import type { Certification, ContactInfo, Education, Experience, Header, Language, Project, Skill, UsesItem } from '../lib/types';

export const headerData: Header = {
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
  photoUrl: '/images/profil.jpeg',
  resumeUrl: '/files/CV-Adjoussou-Romeo-Kouame.pdf',
  resumeUrlEn: '/files/CV-Adjoussou-Romeo-Kouame-EN.pdf',
  availabilityStatus: 'available',
  availabilityLabel: {
    fr: 'En poste chez SAID, ouvert aux opportunités (CDI et missions freelance)',
    en: 'Employed at SAID, open to opportunities (full-time roles and freelance work)',
  },
  seeking: {
    fr: 'Un poste en CDI ou des missions freelance de développement full-stack, web et mobile. Basé à Abidjan, Côte d’Ivoire, et ouvert au télétravail.',
    en: 'A full-time role or freelance work in full-stack web and mobile development. Based in Abidjan, Côte d’Ivoire, and open to remote work.',
  },
  availableFrom: { fr: '', en: '' },
  about: { fr: '', en: '' },
  // Given by Roméo, 18 December 2026.
  interests: {
    fr: 'Jeux vidéo\nMusique\nRandonnée',
    en: 'Video games\nMusic\nHiking',
  },
};

const contactsData = {
  email: 'kouameromeo962@gmail.com',
  phone: '+2250798419730',
  address: {
    fr: "Abidjan, Côte d'Ivoire",
    en: 'Abidjan, Ivory Coast',
  },

  sheetAPI: '',
};

const socialsData = {
  github: 'https://github.com/Romeo-Kouame',
  facebook: '',
  linkedIn: 'https://www.linkedin.com/in/adjoussou-romeo',
  whatsapp: 'https://wa.me/2250798419730',
  instagram: '',
  codepen: '',
  twitter: '',
  reddit: '',
  blogger: '',
  medium: '',
  stackOverflow: '',
  gitlab: '',
  youtube: '',
};

// facebook: waiting on the real profile link ("Roméo Kouamé") — fill in once received.
// whatsapp: click-to-chat link built from +225 07 98 41 97 30 (leading 0 dropped for the international format).

// Fallback used until the admin-editable "contactInfo" section is fetched
// from the API — merges the legacy contactsData + socialsData shape into
// the single object the backend now stores.
export const contactInfoData: ContactInfo = {
  email: contactsData.email,
  phone: contactsData.phone,
  address: contactsData.address,
  sheetAPI: contactsData.sheetAPI,
  ...socialsData,
};

export const experienceData: Experience[] = [
  {
    id: 1,
    company: 'SAID',
    jobtitle: {
      fr: 'Développeur Web & Mobile',
      en: 'Web & Mobile Developer',
    },
    startYear: '2026',
    endYear: 'Present',
  },
  {
    id: 2,
    company: 'KW Legal et Technologie',
    jobtitle: {
      fr: 'Développeur',
      en: 'Developer',
    },
    startYear: '2025-06',
    endYear: '2025-09',
  },
  {
    id: 3,
    company: 'Mandigo',
    jobtitle: {
      fr: 'Développeur',
      en: 'Developer',
    },
    startYear: '2022-09',
    endYear: '2023-01',
  },
  {
    id: 4,
    company: 'Hôpital Général de Katiola (EPHR)',
    jobtitle: {
      fr: 'Stagiaire en développement',
      en: 'Development Intern',
    },
    startYear: '2022',
    endYear: '2023',
  },
];

export const educationData: Education[] = [
  {
    id: 1,
    diploma: { fr: 'Master', en: "Master's" },
    field: {
      fr: 'Big Data & Intelligence Artificielle',
      en: 'Big Data & Artificial Intelligence',
    },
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
    field: {
      fr: "Développement d'Applications",
      en: 'Application Development',
    },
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
];

export const skillsData: Skill[] = [
  {
    id: 1,
    name: 'Laravel',
    description: { fr: 'Framework PHP', en: 'PHP framework' },
    category: 'backend',
    iconUrl: 'https://cdn.simpleicons.org/laravel/FF2D20',
  },
  { id: 2, name: 'PHP', description: { fr: 'Langage côté serveur', en: 'Server-side language' }, category: 'backend', iconUrl: '' },
  { id: 3, name: 'Django', description: { fr: 'Framework Python', en: 'Python framework' }, category: 'backend', iconUrl: '' },
  { id: 4, name: 'Python', description: { fr: 'Langage polyvalent', en: 'General-purpose language' }, category: 'backend', iconUrl: '' },
  { id: 5, name: 'React', description: { fr: 'Interfaces dynamiques', en: 'Dynamic interfaces' }, category: 'frontend', iconUrl: '' },
  { id: 6, name: 'Angular', description: { fr: 'Framework frontend', en: 'Frontend framework' }, category: 'frontend', iconUrl: '' },
  { id: 7, name: 'JavaScript', description: { fr: 'Langage du web', en: 'Web programming language' }, category: 'frontend', iconUrl: '' },
  { id: 8, name: 'MySQL', description: { fr: 'Base de données relationnelle', en: 'Relational database' }, category: 'database', iconUrl: '' },
  { id: 9, name: 'PostgreSQL', description: { fr: 'Base de données relationnelle', en: 'Relational database' }, category: 'database', iconUrl: '' },
  { id: 10, name: 'Git', description: { fr: 'Gestion de versions', en: 'Version control' }, category: 'devops', iconUrl: '' },
  { id: 11, name: 'Tailwind CSS', description: { fr: 'Styles utilitaires pour le web', en: 'Utility-first CSS framework' }, category: 'frontend', iconUrl: '' },
  { id: 12, name: 'Render', description: { fr: 'Hébergement et déploiement', en: 'Hosting and deployment' }, category: 'devops', iconUrl: '' },
  {
    id: 13,
    name: 'Node.js',
    description: { fr: 'Environnement JavaScript côté serveur', en: 'Server-side JavaScript runtime' },
    category: 'backend',
    iconUrl: 'https://cdn.simpleicons.org/nodedotjs/339933',
  },
  { id: 14, name: 'Next.js', description: { fr: 'Framework basé sur React', en: 'React framework' }, category: 'frontend', iconUrl: '' },
  {
    id: 15,
    name: 'Flask',
    description: { fr: 'Micro-framework Python', en: 'Python microframework' },
    category: 'backend',
    iconUrl: 'https://cdn.simpleicons.org/flask/000000',
  },
  {
    id: 16,
    name: 'SQLite',
    description: { fr: 'Base de données relationnelle embarquée', en: 'Embedded relational database' },
    category: 'database',
    iconUrl: '',
  },
  { id: 17, name: 'MongoDB', description: { fr: 'Base de données orientée documents', en: 'Document database' }, category: 'database', iconUrl: '' },
  { id: 18, name: 'Docker', description: { fr: 'Conteneurisation d’applications', en: 'Application containerization' }, category: 'devops', iconUrl: '' },
  { id: 19, name: 'HTML', description: { fr: 'Structure des pages web', en: 'Web page structure' }, category: 'frontend', iconUrl: '' },
  { id: 20, name: 'CSS', description: { fr: 'Mise en forme des interfaces web', en: 'Web interface styling' }, category: 'frontend', iconUrl: '' },
  { id: 21, name: 'Bootstrap', description: { fr: 'Framework CSS responsive', en: 'Responsive CSS framework' }, category: 'frontend', iconUrl: '' },
  {
    id: 22,
    name: 'Bootstrap Studio',
    description: { fr: 'Conception visuelle de sites web', en: 'Visual website design tool' },
    category: 'design',
    iconUrl: '',
  },
  { id: 23, name: 'Vercel', description: { fr: 'Déploiement et hébergement web', en: 'Web hosting and deployment' }, category: 'devops', iconUrl: '' },
];

// The additional technologies are confirmed by the projects and deployment
// details listed in this portfolio. Edit the bilingual descriptions in admin.

// Empty by default — fill in via /admin. Kept empty (not guessed) so nothing
// false ever displays on the public site before real data is entered.
export const languagesData: Language[] = [
  { id: 1, name: { fr: 'Français', en: 'French' }, level: 'fluent' },
  { id: 2, name: { fr: 'Anglais', en: 'English' }, level: 'B2' },
];

export const projectsData: Project[] = [
  {
    id: 10,
    projectName: 'Polo ESATIC — API de vente & paiement mobile money',
    images: [
      {
        url: '/images/projects/polo-esatic.jpg',
        alt: {
          fr: 'Page d’accueil du site : « Le polo officiel de l’ESATIC », bouton Commander, polos Licence bleu et Master blanc, moyens de paiement mobile money, et une photo d’étudiants en polo devant l’école.',
          en: 'Home page: “The official ESATIC polo”, an Order button, blue Bachelor and white Master polos, mobile money payment options, and a photo of students in polos in front of the school.',
        },
      },
    ],
    date: '2026-11',
    figures: {
      fr: '138 | tests automatisés\n3 jours | pour livrer (18–20 novembre 2026)\n6 300 | lignes écrites de ma part, environ\n3 | alertes anti-fraude',
      en: '138 | automated tests\n3 days | to deliver (18–20 November 2026)\n6,300 | lines written by me, approximately\n3 | fraud alerts',
    },
    domain: { fr: 'Vente en ligne et paiement mobile money', en: 'Online sales and mobile money payments' },
    featured: true,
    status: 'delivered',
    sector: { fr: 'Paiement et e-commerce', en: 'Payments and e-commerce' },
    summary: {
      fr: 'Les étudiants de l’ESATIC commandent leur polo et le paient en mobile money, sans créer de compte.',
      en: 'ESATIC students order their polo shirt and pay with mobile money, without creating an account.',
    },
    audience: {
      fr: 'Les étudiants de l’ESATIC, et les trésorières qui vérifient chaque paiement.',
      en: 'ESATIC students, and the treasurers who check every payment.',
    },
    role: {
      fr: 'Lead back-end, en binôme avec Ange Samuel ABOU ABIALY (revue de code croisée) ; une équipe front React travaillait en parallèle.',
      en: 'Back-end lead, paired with Ange Samuel ABOU ABIALY (cross code review); a React front-end team worked in parallel.',
    },
    duration: { fr: '3 jours (18–20 novembre 2026)', en: '3 days (18–20 November 2026)' },
    stackWhy: {
      fr: 'Django REST Framework | Une API découpée en apps, avec des droits vérifiés côté serveur et fermés par défaut.\nPostgreSQL | Le verrou sur la commande, pour que deux trésorières ne décident pas en même temps, et un tableau de bord calculé directement en base.\nJWT | L’authentification des trésorières ; les étudiants, eux, commandent sans compte.\nOpenAPI / Swagger | Un contrat partagé avec l’équipe front React, qui a pu travailler en parallèle.\nGitHub Actions | L’intégration continue (ruff) sur chaque Pull Request.',
      en: 'Django REST Framework | An API split into apps, with server-side permissions that deny by default.\nPostgreSQL | Row locking on the order, so two treasurers can’t decide at the same time, and a dashboard computed in the database.\nJWT | Authentication for treasurers; students order without an account.\nOpenAPI / Swagger | A contract shared with the React front-end team, so they could work in parallel.\nGitHub Actions | Continuous integration (ruff) on every pull request.',
    },
    proof: { fr: '138 tests', en: '138 tests' },
    flowTitle: { fr: 'Le parcours d’une commande', en: 'An order’s journey' },
    flow: {
      fr: 'Commande sans compte\nPaiement Wave, Orange, MTN ou Moov Money\nCapture du paiement jointe à la commande\nVérification par une trésorière, avec 3 alertes anti-fraude\nValidation : le stock n’est réservé qu’à ce moment\nChaque décision est historisée, aucune commande supprimée\nClôture automatique après 7 jours sans réponse',
      en: 'Order without an account\nPayment with Wave, Orange, MTN or Moov Money\nPayment screenshot attached to the order\nCheck by a treasurer, with 3 fraud alerts\nApproval: stock is reserved only at this point\nEvery decision is logged, no order is ever deleted\nAutomatic closing after 7 days without an answer',
    },
    projectDesc: {
      fr: "API de vente pour les polos de l'ESATIC : les étudiants commandent sans compte, paient par Wave, Orange, MTN ou Moov Money et joignent la capture du paiement, qu'une trésorière vérifie avant de valider la commande. Lead back-end, projet d'équipe livré en 3 jours (novembre 2026).",
      en: 'A sales API for ESATIC polo shirts: students order without an account, pay with Wave, Orange, MTN or Moov Money and attach a screenshot of the payment, which a treasurer checks before approving the order. Back-end lead on a team project delivered in 3 days (November 2026).',
    },
    tags: ['Python', 'Django', 'Django REST Framework', 'PostgreSQL', 'JWT', 'OpenAPI', 'GitHub Actions'],
    code: '',
    demo: 'https://esatic-polo.vercel.app/',
    imageUrl: '',
    problem: {
      fr: "Le mobile money est le moyen de paiement des étudiants, mais il n'existe pas d'intégration simple et fiable pour un petit projet. Il fallait vendre en ligne sans compte client, tout en évitant les faux paiements et les commandes traitées deux fois.",
      en: 'Mobile money is how students pay, but there is no simple, reliable integration for a small project. We had to sell online without customer accounts while preventing fake payments and orders being handled twice.',
    },
    architecture: {
      fr: "API Django REST découpée en apps, base PostgreSQL, authentification JWT pour les trésorières, contrat OpenAPI/Swagger partagé avec l'équipe front React (qui a pu travailler en parallèle), un format d'erreur unique et des droits vérifiés côté serveur, fermés par défaut. CI GitHub Actions avec ruff, servi par gunicorn.",
      en: 'Django REST API split into apps, PostgreSQL, JWT authentication for treasurers, an OpenAPI/Swagger contract shared with the React front-end team (so they could work in parallel), a single error format and server-side permissions that deny by default. GitHub Actions CI with ruff, served by gunicorn.',
    },
    solution: {
      fr: "Cycle de vie des commandes en 7 statuts, piloté par une table des actions permises (depuis quel statut, par qui) et une fonction unique, appliquer_transition, qui verrouille la commande en base pour que deux trésorières ne décident pas en même temps ; chaque décision est historisée et aucune commande n'est supprimée. Espace trésorière : fiche commande avec 3 alertes anti-fraude (capture déjà utilisée repérée par empreinte SHA-256, référence de transaction déjà utilisée, stock insuffisant), tableau de bord calculé en base, export CSV compatible Excel protégé contre l'injection de formules, téléchargement des captures journalisé et clôture automatique des commandes sans réponse après 7 jours. Prix toujours recalculés par le serveur, stock réservé à la validation seulement.",
      en: "A 7-status order lifecycle, driven by a table of allowed actions (from which status, by whom) and a single function, appliquer_transition, which locks the order row so two treasurers can't decide at the same time; every decision is logged and no order is ever deleted. Treasurer area: order sheet with 3 fraud alerts (reused screenshot detected by SHA-256 fingerprint, reused transaction reference, insufficient stock), a dashboard computed in the database, an Excel-friendly CSV export protected against formula injection, logged access to payment screenshots, and automatic closing of orders left unanswered for 7 days. Prices are always recomputed server-side and stock is only reserved on approval.",
    },
    difficulties: {
      fr: "Choisir une vérification humaine des paiements plutôt qu'une API de paiement, adaptée à l'usage local du mobile money, et la rendre sûre : vérification du type réel des fichiers envoyés, limite du nombre d'essais, aucune donnée personnelle dans les logs, verrouillage contre les décisions concurrentes. Travail en binôme avec Ange Samuel ABOU ABIALY, avec revue de code croisée.",
      en: 'Choosing human payment verification over a payment API, to fit how mobile money is used locally, and making it safe: checking the real type of uploaded files, rate limiting, no personal data in logs, locking against concurrent decisions. Worked in pair with Ange Samuel ABOU ABIALY, with cross code review.',
    },
    result: {
      fr: '138 tests automatisés au vert sur le projet, environ 6 300 lignes écrites de ma part, livraison en 3 jours (18–20 novembre 2026). Prêt pour la mise en production : HTTPS forcé, cookies sécurisés, check --deploy sans erreur et guide de déploiement. Organisation en kanban, une branche et une Pull Request par tâche.',
      en: '138 passing automated tests across the project, about 6,300 lines written by me, delivered in 3 days (18–20 November 2026). Ready for deployment: forced HTTPS, secure cookies, a clean check --deploy and a deployment guide. Kanban workflow with one branch and one pull request per task.',
    },
  },
  {
    id: 1,
    projectName: 'AUKAZ',
    images: [
      {
        url: '/images/projects/aukaz.jpg',
        alt: {
          fr: 'Page d’accueil d’AUKAZ : barre de recherche par marque, modèle ou budget, catégories populaires (SUV, berline, 4x4, pick-up) et services d’accompagnement.',
          en: 'AUKAZ home page: search by make, model or budget, popular categories (SUV, saloon, 4x4, pick-up) and support services.',
        },
      },
    ],
    summary: {
      fr: 'Vendre, acheter, comparer et estimer un véhicule à partir de petites annonces automobiles.',
      en: 'Sell, buy, compare and value a vehicle through car classified ads.',
    },
    audience: {
      fr: 'Les personnes qui veulent vendre ou acheter un véhicule.',
      en: 'People who want to sell or buy a vehicle.',
    },
    sector: { fr: 'Marketplace', en: 'Marketplace' },
    domain: { fr: 'Marketplace automobile', en: 'Car marketplace' },
    featured: true,
    status: '',
    projectDesc: {
      fr: 'Plateforme de petites annonces automobiles pour vendre, acheter, comparer et estimer un véhicule.',
      en: 'A classified-ads platform for selling, buying, comparing and estimating vehicles.',
    },
    tags: [],
    code: '',
    demo: '',
    logoUrl: '/images/projects/aukaz-logo.png',
    imageUrl: '',
  },
  {
    // From the three private repositories (loyer, loyer-frontend, loyer-mobile) and the live site.
    id: 13,
    projectName: 'Misoua — Gestion des loyers en Côte d’Ivoire',
    images: [
      {
        url: '/images/projects/misoua.jpg',
        blur: 'data:image/jpeg;base64,/9j/2wBDABALDA4MChAODQ4SERATGCgaGBYWGDEjJR0oOjM9PDkzODdASFxOQERXRTc4UG1RV19iZ2hnPk1xeXBkeFxlZ2P/2wBDARESEhgVGC8aGi9jQjhCY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2P/wAARCAALABADASIAAhEBAxEB/8QAFAABAAAAAAAAAAAAAAAAAAAABv/EACIQAQACAQMDBQAAAAAAAAAAAAECAxEABDEFEiETQVFxgf/EABQBAQAAAAAAAAAAAAAAAAAAAAP/xAAYEQADAQEAAAAAAAAAAAAAAAAAAQIRMf/aAAwDAQACEQMRAD8AM2VVlMJwZxkhk5H50j2XRt4bJ3Cxqr7fVF8qfftovXZNMM5IcC5xptsrbNx0qcbZySmntgDjBh8OOf3S08Dlb0//2Q==',
        alt: {
          fr: 'Page d’accueil de Misoua : « Vos loyers, sans vous déplacer », les boutons Commencer gratuitement et Voir la démonstration, et deux écrans de téléphone : un reçu de loyer de 180 000 FCFA marqué Payé et l’accueil d’une propriétaire.',
          en: 'Misoua home page: “Your rents, without leaving home”, the Start for free and Watch the demo buttons, and two phone screens: a 180,000 FCFA rent receipt marked Paid and a landlord’s home screen.',
        },
      },
    ],
    date: '2026-12',
    figures: {
      fr: '800+ | tests automatisés sur l’API\n3 | applications : l’API, le site et l’application Android',
      en: '800+ | automated tests on the API\n3 | apps: the API, the website and the Android app',
    },
    domain: { fr: 'Gestion locative', en: 'Rental management' },
    featured: true,
    status: 'in-progress',
    sector: { fr: 'Immobilier', en: 'Real estate' },
    summary: {
      fr: 'Les propriétaires suivent leurs loyers depuis leur téléphone, et les locataires gardent un reçu de chaque paiement.',
      en: 'Landlords follow their rents from their phone, and tenants keep a receipt for every payment.',
    },
    audience: {
      fr: 'Les propriétaires en Côte d’Ivoire, souvent loin de leurs logements, leurs locataires, et l’équipe qui vérifie les identités et règle les litiges.',
      en: 'Landlords in Côte d’Ivoire, often far from their homes, their tenants, and the team that checks identities and settles disputes.',
    },
    role: {
      fr: 'Seul développeur du projet, de l’API au site et à l’application Android.',
      en: 'Sole developer on the project, from the API to the website and the Android app.',
    },
    duration: { fr: 'Depuis août 2026, en cours', en: 'Since August 2026, ongoing' },
    stackWhy: {
      fr: 'Node.js, Express et TypeScript | Une seule API pour le site et l’application : un compte créé sur l’un marche sur l’autre.\nPostgreSQL, sans ORM | Des requêtes et des migrations écrites en SQL, pour garder la main sur ce qui touche à l’argent : verrous, contraintes, et un journal que la base refuse de modifier.\nRedis | La limite des essais (connexion, codes) partagée entre les serveurs.\nReact, Vite et Tailwind CSS | Le site public et l’espace connecté, avec un poids de page contrôlé à chaque fabrication.\nReact Native et Expo | L’application Android, mise à jour sans nouvel APK quand seuls les écrans changent.\nGemini | Willy, l’assistant, rédige ses réponses à partir des articles d’aide de Misoua ; sans Gemini, la recherche choisit l’article le plus proche.\nJest et Supertest | Plus de 800 tests sur une vraie base PostgreSQL, lancés par GitHub Actions à chaque envoi.\nVercel | L’API, le site et les tâches planifiées : reversements et rappels de loyer.',
      en: 'Node.js, Express and TypeScript | A single API for the website and the app: an account made on one works on the other.\nPostgreSQL, no ORM | Queries and migrations written in SQL, to stay in control of everything that touches money: locks, constraints, and a log the database refuses to change.\nRedis | Attempt limits (sign-in, codes) shared between servers.\nReact, Vite and Tailwind CSS | The public website and the signed-in area, with a page weight checked on every build.\nReact Native and Expo | The Android app, updated without a new APK when only the screens change.\nGemini | Willy, the assistant, writes his answers from Misoua’s help articles; without Gemini, the search picks the closest article.\nJest and Supertest | Over 800 tests on a real PostgreSQL database, run by GitHub Actions on every push.\nVercel | The API, the website and the scheduled jobs: payouts and rent reminders.',
    },
    proof: { fr: '800+ tests', en: '800+ tests' },
    flowTitle: { fr: 'Le mois d’un loyer', en: 'A rent’s month' },
    flow: {
      fr: 'Une semaine avant la date, le locataire reçoit un rappel avec le montant exact\nLe loyer est payé ; en espèces, le locataire le déclare et le propriétaire confirme\nUn reçu daté est créé pour les deux, avec un code qui prouve qu’il est authentique\nEn ligne, quand le paiement sera ouvert : la part du propriétaire est retenue 48 heures, puis part vers son numéro Mobile Money\nLes retards se listent seuls, avec un message de relance prêt pour WhatsApp\nEn fin de mois, le bilan est à jour et la quittance prête en PDF',
      en: 'A week before the due date, the tenant gets a reminder with the exact amount\nThe rent is paid; in cash, the tenant declares it and the landlord confirms\nA dated receipt is made for both, with a code that proves it is genuine\nOnline, once payment opens: the landlord’s share is held for 48 hours, then sent to their Mobile Money number\nLate payments are listed automatically, with a reminder message ready for WhatsApp\nAt the end of the month, the summary is up to date and the rent receipt is ready as a PDF',
    },
    projectDesc: {
      fr: 'Plateforme de gestion locative pour la Côte d’Ivoire : les propriétaires suivent leurs loyers, invitent leurs locataires et voient les retards ; les locataires gardent un reçu de chaque paiement et signalent leurs pannes. Une API, un site web et une application Android, en cours de finition.',
      en: 'A rental management platform for Côte d’Ivoire: landlords follow their rents, invite their tenants and see who is late; tenants keep a receipt for every payment and report repairs. An API, a website and an Android app, which is being finished.',
    },
    tags: ['TypeScript', 'React', 'React Native', 'Node.js', 'Express', 'PostgreSQL', 'Redis', 'Vite', 'Expo', 'Tailwind CSS', 'Jest'],
    code: '',
    demo: 'https://misoua.vercel.app/',
    imageUrl: '',
    codeNote: { fr: 'Le code reste privé.', en: 'The code stays private.' },
    problem: {
      fr: 'Beaucoup de loyers se suivent encore dans un cahier : on ne sait plus si le loyer a été payé le 10 ou le 11, le locataire n’a pas toujours de reçu, et le propriétaire qui habite une autre ville doit se déplacer ou faire confiance. Il fallait un outil qui marche depuis un simple téléphone, partout en Côte d’Ivoire, avec le Mobile Money que tout le monde utilise.',
      en: 'Many rents are still tracked in a notebook: nobody remembers whether the rent was paid on the 10th or the 11th, the tenant does not always get a receipt, and a landlord living in another city has to travel or take it on trust. It needed a tool that works from a simple phone, anywhere in Côte d’Ivoire, with the Mobile Money everyone uses.',
    },
    architecture: {
      fr: 'Trois dépôts qui parlent à la même API : l’API (Express et TypeScript, SQL écrit à la main sur PostgreSQL, Redis pour limiter les essais), le site (React 19 et Vite) et l’application Android (React Native et Expo). Tout ce qui parle au prestataire de paiement tient dans un seul fichier : en changer ne touche pas au reste, protections contre le double paiement comprises. Les reversements et les rappels partent de tâches planifiées chaque matin. Le journal d’audit est chaîné : chaque ligne porte l’empreinte de la précédente, et une vérification quotidienne voit toute ligne changée ou retirée. La connexion en deux étapes est obligatoire pour les administrateurs.',
      en: 'Three repositories talking to the same API: the API (Express and TypeScript, hand-written SQL on PostgreSQL, Redis for attempt limits), the website (React 19 and Vite) and the Android app (React Native and Expo). Everything that talks to the payment provider fits in a single file: changing provider leaves the rest untouched, double-payment protections included. Payouts and reminders run from scheduled jobs every morning. The audit log is chained: each line carries the fingerprint of the one before, and a daily check spots any line changed or removed. Two-step sign-in is compulsory for administrators.',
    },
    solution: {
      fr: 'Chaque logement a son bail, qui lie au bien un locataire invité par email. Misoua envoie les rappels, compte les retards au jour près et crée un reçu daté à chaque paiement, même en espèces. Chaque document remis (reçu, quittance, bail) porte un code qui permet de vérifier sur le site qu’il est authentique. Le locataire signale une panne avec une photo et la suit jusqu’à la réparation ; chaque logement a sa conversation, avec notes vocales. Willy, l’assistant, répond aux questions à partir des articles d’aide.',
      en: 'Each home has its lease, which links a tenant invited by email to the property. Misoua sends the reminders, counts late days precisely and makes a dated receipt for every payment, cash included. Every document it gives out (receipt, rent receipt, lease) carries a code that lets anyone check on the site that it is genuine. The tenant reports a repair with a photo and follows it until it is fixed; each home has its own conversation, with voice notes. Willy, the assistant, answers questions from the help articles.',
    },
    difficulties: {
      fr: 'Protéger l’argent avant même qu’il circule : un reversement reste bloqué tant que l’identité du propriétaire et son bien ne sont pas vérifiés, et changer le numéro qui reçoit l’argent demande le mot de passe, prévient par email et suspend les reversements 72 heures. Faire tenir le tout sur un téléphone d’entrée de gamme : le site refuse de se fabriquer si la première visite dépasse 215 Ko, remplace ses vidéos par une image sur une connexion lente, et l’application existe aussi pour les anciens téléphones 32 bits.',
      en: 'Protecting the money before it even moves: a payout stays blocked until the landlord’s identity and property are verified, and changing the number that receives the money asks for the password, sends a warning email and pauses payouts for 72 hours. Making it all fit an entry-level phone: the website refuses to build if the first visit goes over 215 KB, swaps its videos for a picture on a slow connection, and the app also comes in a build for older 32-bit phones.',
    },
    result: {
      fr: 'Le site et l’API sont en ligne. Tant qu’aucun prestataire de paiement n’est branché, le paiement en ligne reste fermé : les locataires déclarent leurs paiements, que le propriétaire confirme. L’application Android est en cours de finition. Plus de 800 tests automatisés tournent sur une vraie base PostgreSQL à chaque envoi sur GitHub.',
      en: 'The website and the API are live. Until a payment provider is connected, online payment stays closed: tenants declare their payments, which the landlord confirms. The Android app is being finished. Over 800 automated tests run on a real PostgreSQL database on every push to GitHub.',
    },
  },
  {
    id: 4,
    projectName: 'DocOnline',
    summary: {
      fr: 'Les patients prennent rendez-vous avec un médecin et le consultent à distance.',
      en: 'Patients book an appointment with a doctor and see them remotely.',
    },
    audience: {
      fr: 'Les patients et les médecins, avec un espace d’administration.',
      en: 'Patients and doctors, with an admin area.',
    },
    role: {
      fr: 'Développeur full-stack, projet académique à l’ESATIC, avec la modélisation UML complète (classes, cas d’utilisation, séquences).',
      en: 'Full-stack developer, academic project at ESATIC, including the full UML model (class, use case and sequence diagrams).',
    },
    duration: {
      fr: 'Année universitaire 2024–2025',
      en: '2024–2025 academic year',
    },
    sector: { fr: 'Santé', en: 'Healthcare' },
    domain: { fr: 'Téléconsultation médicale', en: 'Medical teleconsultation' },
    featured: false,
    status: '',
    projectDesc: {
      fr: 'Plateforme de téléconsultation médicale : prise de rendez-vous, architecture MVC, API REST sécurisée par JWT et gestion multi-rôles (médecin/patient/admin).',
      en: 'Medical teleconsultation platform: appointment booking, MVC architecture, JWT-secured REST API and multi-role management (doctor/patient/admin).',
    },
    tags: ['Laravel', 'React', 'MySQL', 'JWT'],
    code: 'https://github.com/Romeo-Kouame/Api-DocOnline',
    demo: '',
    imageUrl: '',
  },
  {
    id: 5,
    projectName: 'EDU-CI',
    summary: {
      fr: 'Les élèves révisent le BEPC et le BAC par courtes leçons (micro-learning).',
      en: 'Students revise for the BEPC and BAC exams in short lessons (micro-learning).',
    },
    audience: {
      fr: 'Les élèves qui préparent le BEPC ou le BAC.',
      en: 'Students preparing for the BEPC or BAC exams.',
    },
    sector: { fr: 'Éducation', en: 'Education' },
    domain: { fr: 'Éducation', en: 'Education' },
    featured: false,
    status: '',
    projectDesc: {
      fr: "Plateforme d'apprentissage en micro-learning pour la préparation au BEPC et au BAC.",
      en: 'Micro-learning platform to help students prepare for the BEPC and BAC exams.',
    },
    tags: [],
    code: '',
    demo: '',
    imageUrl: '',
  },
  {
    id: 6,
    projectName: 'CINEDROME',
    summary: {
      fr: 'Regarder des vidéos en streaming, sur une plateforme pensée pour le contexte africain.',
      en: 'Watch videos online, on a streaming platform designed for the African context.',
    },
    sector: { fr: 'Médias', en: 'Media' },
    domain: { fr: 'Streaming vidéo', en: 'Video streaming' },
    featured: false,
    status: '',
    projectDesc: {
      fr: 'Plateforme de streaming vidéo adaptée au contexte africain.',
      en: 'A video streaming platform adapted to the African context.',
    },
    tags: [],
    code: '',
    demo: '',
    imageUrl: '',
  },
  {
    id: 7,
    projectName: 'SIRAWAY',
    summary: {
      fr: 'Gérer les documents et le courrier sous forme électronique (GED/GEC).',
      en: 'Manage documents and mail electronically (EDM/EMM).',
    },
    sector: { fr: 'Gestion documentaire', en: 'Document management' },
    domain: { fr: 'Gestion documentaire', en: 'Document management' },
    featured: false,
    status: '',
    projectDesc: {
      fr: 'Gestion électronique des documents et des courriers (GED/GEC).',
      en: 'Electronic document and mail management system (EDM/EMM).',
    },
    tags: [],
    code: '',
    demo: '',
    imageUrl: '',
  },
  {
    id: 8,
    projectName: 'Portfolio Full Stack v2',
    summary: {
      fr: 'Mon précédent site personnel : il présente mon travail et transmet les messages de contact par e-mail.',
      en: 'My previous personal website: it presents my work and forwards contact messages by email.',
    },
    audience: {
      fr: 'Les recruteurs et les clients qui découvrent mon travail.',
      en: 'Recruiters and clients discovering my work.',
    },
    sector: { fr: 'Sites web', en: 'Websites' },
    domain: { fr: 'Site personnel', en: 'Personal website' },
    featured: false,
    status: '',
    projectDesc: {
      fr: 'Backend Django avec API REST, formulaire de contact et notifications e-mail (Gmail SMTP). Mode clair/sombre, déploiement sur Render.com.',
      en: 'Django backend with a REST API, contact form and email notifications (Gmail SMTP). Light/dark mode, deployed on Render.com.',
    },
    tags: ['Django', 'Tailwind CSS', 'Render'],
    code: '',
    demo: '',
    imageUrl: '',
  },
  {
    id: 9,
    projectName: 'Site Institutionnel — Mission Les Amis du Christ',
    images: [
      {
        url: '/images/projects/amis-du-christ.jpg',
        alt: {
          fr: 'Page d’accueil de la Mission Les Amis du Christ : « Une famille vous attend ce dimanche », prochain culte avec compte à rebours, choix de l’église et photos de membres.',
          en: 'Home page of the Mission Les Amis du Christ: “A family is waiting for you this Sunday”, the next service with a countdown, a church picker and photos of members.',
        },
      },
    ],
    summary: {
      fr: 'Le site de la Mission Les Amis du Christ : actualités, événements et ressources spirituelles.',
      en: 'The website of the Mission Les Amis du Christ: news, events and spiritual resources.',
    },
    audience: {
      fr: 'Les membres de la communauté et ses visiteurs.',
      en: 'Community members and visitors.',
    },
    sector: { fr: 'Sites web', en: 'Websites' },
    domain: { fr: 'Site institutionnel', en: 'Institutional website' },
    featured: false,
    status: '',
    projectDesc: {
      fr: 'Site vitrine pour actualités communautaires, événements et ressources spirituelles. Interface responsive et accessible.',
      en: 'Showcase site for community news, events and spiritual resources. Responsive, accessible interface.',
    },
    tags: ['Django', 'PostgreSQL', 'Tailwind CSS'],
    code: '',
    demo: 'https://amisduchrist-mission.vercel.app/',
    imageUrl: '',
  },
  {
    id: 11,
    projectName: 'IT Gala',
    images: [
      {
        url: '/images/projects/it-gala.jpg',
        alt: {
          fr: 'Page d’accueil du gala sur fond sombre : titre « A Night To Shine Behind The Mask », boutons Mon espace et Découvrir le programme.',
          en: 'Gala home page on a dark background: the title “A Night To Shine Behind The Mask”, with My space and See the programme buttons.',
        },
      },
    ],
    sector: { fr: 'Sites web', en: 'Websites' },
    domain: { fr: 'Site événementiel', en: 'Event website' },
    featured: false,
    status: '',
    // From the live site (itgala-esatic.org).
    summary: {
      fr: 'Le site officiel des IT Awards 2026, le gala annuel qui célèbre les talents tech, les étudiants et leurs projets.',
      en: 'The official website of the IT Awards 2026, the yearly gala celebrating tech talent, students and their projects.',
    },
    tags: [],
    code: '',
    demo: 'https://itgala-esatic.org/',
    imageUrl: '',
  },
];

// Real projects from Roméo Kouamé's CV and portfolio brief. Code/demo links stay empty until a
// real repository or demo exists; status stays empty unless confirmed.

// Filled from /admin once real; nothing is shown while they are empty.
export const certificationsData: Certification[] = [];
export const usesData: UsesItem[] = [];
