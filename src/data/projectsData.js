// AUKAZ logo: the site's own icon, from https://aukaz.ci/favicon-512.png
import aukazLogo from '../assets/projects/aukaz-logo.png'

export const projectsData = [
    {
        id: 10,
        projectName: 'Polo ESATIC — API de vente & paiement mobile money',
        date: '2026-11',
        figures: {
            fr: '138 | tests automatisés\n3 jours | pour livrer (18–20 novembre 2026)\n6 300 | lignes écrites de ma part, environ\n3 | alertes anti-fraude',
            en: '138 | automated tests\n3 days | to deliver (18–20 November 2026)\n6,300 | lines written by me, approximately\n3 | fraud alerts',
        },
        domain: { fr: 'Vente en ligne et paiement mobile money', en: 'Online sales and mobile money payments' },
        featured: true,
        status: 'delivered',
        proof: { fr: '138 tests', en: '138 tests' },
        flowTitle: { fr: 'Le parcours d’une commande', en: 'An order’s journey' },
        flow: {
            fr: 'Commande sans compte\nPaiement Wave, Orange, MTN ou Moov Money\nCapture du paiement jointe à la commande\nVérification par une trésorière, avec 3 alertes anti-fraude\nValidation : le stock n’est réservé qu’à ce moment\nChaque décision est historisée, aucune commande supprimée\nClôture automatique après 7 jours sans réponse',
            en: 'Order without an account\nPayment with Wave, Orange, MTN or Moov Money\nPayment screenshot attached to the order\nCheck by a treasurer, with 3 fraud alerts\nApproval: stock is reserved only at this point\nEvery decision is logged, no order is ever deleted\nAutomatic closing after 7 days without an answer',
        },
        projectDesc: {
            fr: 'API de vente pour les polos de l\'ESATIC : les étudiants commandent sans compte, paient par Wave, Orange, MTN ou Moov Money et joignent la capture du paiement, qu\'une trésorière vérifie avant de valider la commande. Lead back-end, projet d\'équipe livré en 3 jours (novembre 2026).',
            en: 'A sales API for ESATIC polo shirts: students order without an account, pay with Wave, Orange, MTN or Moov Money and attach a screenshot of the payment, which a treasurer checks before approving the order. Back-end lead on a team project delivered in 3 days (November 2026).',
        },
        tags: ['Python', 'Django', 'Django REST Framework', 'PostgreSQL', 'JWT', 'OpenAPI', 'GitHub Actions'],
        code: '',
        demo: 'https://esatic-polo.vercel.app/',
        imageUrl: '',
        problem: {
            fr: 'Le mobile money est le moyen de paiement des étudiants, mais il n\'existe pas d\'intégration simple et fiable pour un petit projet. Il fallait vendre en ligne sans compte client, tout en évitant les faux paiements et les commandes traitées deux fois.',
            en: 'Mobile money is how students pay, but there is no simple, reliable integration for a small project. We had to sell online without customer accounts while preventing fake payments and orders being handled twice.',
        },
        architecture: {
            fr: 'API Django REST découpée en apps, base PostgreSQL, authentification JWT pour les trésorières, contrat OpenAPI/Swagger partagé avec l\'équipe front React (qui a pu travailler en parallèle), un format d\'erreur unique et des droits vérifiés côté serveur, fermés par défaut. CI GitHub Actions avec ruff, servi par gunicorn.',
            en: 'Django REST API split into apps, PostgreSQL, JWT authentication for treasurers, an OpenAPI/Swagger contract shared with the React front-end team (so they could work in parallel), a single error format and server-side permissions that deny by default. GitHub Actions CI with ruff, served by gunicorn.',
        },
        solution: {
            fr: 'Cycle de vie des commandes en 7 statuts, piloté par une table des actions permises (depuis quel statut, par qui) et une fonction unique, appliquer_transition, qui verrouille la commande en base pour que deux trésorières ne décident pas en même temps ; chaque décision est historisée et aucune commande n\'est supprimée. Espace trésorière : fiche commande avec 3 alertes anti-fraude (capture déjà utilisée repérée par empreinte SHA-256, référence de transaction déjà utilisée, stock insuffisant), tableau de bord calculé en base, export CSV compatible Excel protégé contre l\'injection de formules, téléchargement des captures journalisé et clôture automatique des commandes sans réponse après 7 jours. Prix toujours recalculés par le serveur, stock réservé à la validation seulement.',
            en: 'A 7-status order lifecycle, driven by a table of allowed actions (from which status, by whom) and a single function, appliquer_transition, which locks the order row so two treasurers can\'t decide at the same time; every decision is logged and no order is ever deleted. Treasurer area: order sheet with 3 fraud alerts (reused screenshot detected by SHA-256 fingerprint, reused transaction reference, insufficient stock), a dashboard computed in the database, an Excel-friendly CSV export protected against formula injection, logged access to payment screenshots, and automatic closing of orders left unanswered for 7 days. Prices are always recomputed server-side and stock is only reserved on approval.',
        },
        difficulties: {
            fr: 'Choisir une vérification humaine des paiements plutôt qu\'une API de paiement, adaptée à l\'usage local du mobile money, et la rendre sûre : vérification du type réel des fichiers envoyés, limite du nombre d\'essais, aucune donnée personnelle dans les logs, verrouillage contre les décisions concurrentes. Travail en binôme avec Ange Samuel ABOU ABIALY, avec revue de code croisée.',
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
        logoUrl: aukazLogo,
        imageUrl: ''
    },
    {
        id: 2,
        projectName: 'ERP / CRM Multi-tenant',
        domain: { fr: 'SaaS multi-tenant', en: 'Multi-tenant SaaS' },
        featured: true,
        status: '',
        projectDesc: {
            fr: 'Plateforme de gestion d\'entreprise (clients, ventes, RH, finance, stock) pensée pour héberger plusieurs entreprises.',
            en: 'A business management platform (clients, sales, HR, finance, stock) designed to host multiple companies.',
        },
        tags: [],
        code: '',
        demo: '',
        imageUrl: ''
    },
    {
        id: 3,
        projectName: 'ELEPHANT Santé',
        domain: { fr: 'Santé', en: 'Healthcare' },
        featured: true,
        status: '',
        projectDesc: {
            fr: 'Prise de rendez-vous, recherche de médecins, téléconsultation et rappels SMS pour l\'accès aux soins.',
            en: 'Appointment booking, doctor search, teleconsultation and SMS reminders for healthcare access.',
        },
        tags: [],
        code: '',
        demo: '',
        imageUrl: ''
    },
    {
        id: 4,
        projectName: 'DocOnline',
        domain: { fr: 'Téléconsultation médicale', en: 'Medical teleconsultation' },
        featured: false,
        status: '',
        projectDesc: {
            fr: 'Plateforme de téléconsultation médicale : prise de rendez-vous, architecture MVC, API REST sécurisée par JWT et gestion multi-rôles (médecin/patient/admin).',
            en: 'Medical teleconsultation platform: appointment booking, MVC architecture, JWT-secured REST API and multi-role management (doctor/patient/admin).',
        },
        tags: ['Laravel', 'React JS', 'MySQL', 'JWT'],
        code: '',
        demo: '',
        imageUrl: ''
    },
    {
        id: 5,
        projectName: 'EDU-CI',
        domain: { fr: 'Éducation', en: 'Education' },
        featured: false,
        status: '',
        projectDesc: {
            fr: 'Plateforme d\'apprentissage en micro-learning pour la préparation au BEPC et au BAC.',
            en: 'Micro-learning platform to help students prepare for the BEPC and BAC exams.',
        },
        tags: [],
        code: '',
        demo: '',
        imageUrl: ''
    },
    {
        id: 6,
        projectName: 'CINEDROME',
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
        imageUrl: ''
    },
    {
        id: 7,
        projectName: 'SIRAWAY',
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
        imageUrl: ''
    },
    {
        id: 8,
        projectName: 'Portfolio Full Stack v2',
        domain: { fr: 'Site personnel', en: 'Personal website' },
        featured: false,
        status: '',
        projectDesc: {
            fr: 'Backend Django avec API REST, formulaire de contact et notifications e-mail (Gmail SMTP). Mode clair/sombre, déploiement sur Render.com.',
            en: 'Django backend with a REST API, contact form and email notifications (Gmail SMTP). Light/dark mode, deployed on Render.com.',
        },
        tags: ['Django', 'Tailwind CSS', 'Render.com'],
        code: '',
        demo: '',
        imageUrl: ''
    },
    {
        id: 9,
        projectName: 'Site Institutionnel — Mission Les Amis du Christ',
        domain: { fr: 'Site institutionnel', en: 'Institutional website' },
        featured: false,
        status: '',
        projectDesc: {
            fr: 'Site vitrine pour actualités communautaires, événements et ressources spirituelles. Interface responsive et accessible.',
            en: 'Showcase site for community news, events and spiritual resources. Responsive, accessible interface.',
        },
        tags: ['Django', 'PostgreSQL', 'Tailwind CSS'],
        code: '',
        demo: '',
        imageUrl: ''
    },
]

// Real projects from Roméo Kouamé's CV and portfolio brief. Code/demo links stay empty until a
// real repository or demo exists; status stays empty unless confirmed.
