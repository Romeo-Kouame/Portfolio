# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Visiteur principal : recruteurs et managers techniques (CTO, lead dev).** Ils évaluent en quelques secondes, souvent depuis un lien LinkedIn ou un CV, s'il vaut la peine de proposer un entretien pour un CDI. Ce qu'ils cherchent : le niveau réel, la façon de travailler, des preuves concrètes.
- **Visiteur secondaire : clients et partenaires (missions freelance).** Entreprises ou porteurs de projet qui veulent savoir s'ils peuvent lui confier la construction d'un produit.
- **Utilisateur interne : Roméo lui-même**, qui met le contenu à jour depuis le back-office `/admin` sans toucher au code.

## Product Purpose

Portfolio personnel et professionnel d'Adjoussou Roméo Kouamé. Il doit établir sa crédibilité très vite et transformer une visite en prise de contact : entretien d'abord, mission ensuite.

Le succès, c'est qu'un recruteur comprenne en moins d'une minute qui il est, ce qu'il a construit et comment il réfléchit, puis le contacte (formulaire, e-mail, LinkedIn, WhatsApp) ou télécharge son CV.

Statut à afficher : **en poste, ouvert aux opportunités** (CDI et missions freelance).

## Positioning

Développeur Full-Stack (web et mobile), architecte logiciel, avec une spécialisation Big Data et Intelligence Artificielle (Master 2 à l'ESATIC). L'IA et la donnée sont un axe principal du profil, pas une simple perspective.

Ce qui le distingue : il part d'un vrai besoin métier, conçoit l'architecture, développe la solution et l'accompagne dans le temps. Programmer est un moyen, pas une fin. Il ne veut pas être perçu comme « un développeur de plus ».

Le terme « Product Designer » est volontairement abandonné.

## Operating Context

- Basé à Abidjan, Côte d'Ivoire. Contexte local à respecter dans les projets, par exemple le paiement mobile money (Wave, Orange, MTN, Moov).
- Le site est bilingue français / anglais : le français par défaut, une bascule de langue, et chaque contenu saisi dans les deux langues.
- Les visiteurs arrivent surtout depuis LinkedIn (`https://www.linkedin.com/in/adjoussou-romeo`), un CV ou GitHub (`https://github.com/Romeo-Kouame`).
- Parcours : page d'accueil en une seule page (sections), plus une page détail par projet (`/projects/:id`).

## Capabilities and Constraints

- **Socle conservé :** React (Create React App) pour le site public ; API serverless Vercel dans `api/` ; base Postgres Neon ; fichiers sur Vercel Blob ; back-office maison sur `/admin`. La refonte porte sur le site public. L'API, la base et l'admin sont conservés. Une migration vers Vite + React 18 est possible, Astro + Sanity est écarté.
- **Le contenu vient de la base :** le site public lit chaque section via `/api/content/:section`. Les fichiers de `src/data/` servent de secours quand la base est vide ou injoignable. Toute nouvelle structure de contenu doit rester éditable depuis `/admin`.
- Sections éditables aujourd'hui : en-tête, à propos, compétences, expériences, formations, projets, services, réalisations / certifications, coordonnées.
- Formulaire de contact avec envoi réel d'e-mail (`api/contact.js`, nodemailer) et compteur de visites.
- Hébergement Vercel. Le site public est actuellement servi sur `romeo-kouame.vercel.app` (pas encore de nom de domaine propre).
- Points non décidés : nom de domaine définitif ; ordre et regroupement des sections ; affichage ou non d'une section Expérience distincte (le composant existe mais n'est pas monté).

## Brand Commitments

- **Nom affiché : Adjoussou Roméo Kouamé.** Nom complet : Kouamé Adjoussou Wilfried Roméo.
- **Ton** (partout, micro-textes et messages d'erreur compris) : professionnel, calme, sobre, confiant, authentique, humain. Le métier d'abord (pourquoi le produit existe, à qui il sert), la technique ensuite. Jamais arrogant, aucun buzzword creux, aucune exagération.
- Ne jamais inventer de chiffres, d'utilisateurs, de clients, de résultats ou de témoignages.
- **Animation ambitieuse (décision du 23/11/2026) :** le site doit être animé de façon marquante. Référence citée : motionsites.ai (sites cinématiques, fonds animés, 3D, défilement scénarisé). Cette référence fixe le niveau d'ambition visuelle, pas l'univers. Le ton des textes, lui, reste calme et factuel.
- **Monde visuel (décision du 08/12/2026, remplace celle du 28/11/2026) :** refonte complète en Next.js, librement imaginée et sans reprendre l'ancien style, avec des animations marquantes. Le monde retenu est « le guichet » : le reçu de transaction mobile money. Un comptoir vert kiosque couvre chaque page d'un bord à l'autre ; les projets s'impriment en reçus sur papier thermique, à l'encre violet-noir. Un tampon violet n'apparaît que lorsqu'un statut a réellement été saisi. Le vert-citron est réservé à l'action principale. Bricolage Grotesque porte la voix et Geist Mono les données des reçus. Le mouvement est marquant (impression du reçu, section Méthode épinglée au défilement, apparitions au défilement) mais respecte toujours `prefers-reduced-motion`.
- Ne jamais présenter les projets comme des exercices scolaires.
- Pas de jauges ni de pourcentages de compétences.
- Assets existants : photo de profil (`public/images/profil.jpeg`, `Mes_infos/profil.jpeg`), CV (`public/files/CV-Adjoussou-Romeo-Kouame.pdf`, `Mes_infos/CV_Romeo_Kouame.pdf`), icône (`src/app/icon.svg`).

## Evidence on Hand

- **Parcours :** Développeur Web & Mobile chez SAID (depuis juillet 2026) ; Développeur chez KW Legal et Technologie (juin à septembre 2025) ; Développeur chez Mandigo (septembre 2022 à janvier 2023) ; stage de développement à l'Hôpital Général de Katiola (EPHR).
- **Formation :** Master 2 Big Data & Intelligence Artificielle, ESATIC.
- **Langues :** français (professionnel), anglais (intermédiaire).
- **Compétences :** Laravel, PHP, Django, Node.js, Python ; React, Angular, Tailwind CSS, Vite ; MySQL, PostgreSQL, SQL Server ; Git, Docker, GitHub Actions, Vercel.
- **Projet documenté en détail : Polo ESATIC** (API de vente et paiement mobile money vérifié, novembre 2026), avec problème, architecture, solution, difficultés et résultats (138 tests, livraison en 3 jours, travail en binôme). C'est le modèle à suivre pour les études de cas.
- **Autres projets, description courte seulement :** AUKAZ (marketplace automobile), ERP / CRM multi-tenant (SaaS), ELEPHANT Santé (healthtech), DocOnline, EDU-CI (edtech), CINEDROME (streaming), SIRAWAY (GED / GEC), Portfolio Full Stack v2, site institutionnel Mission Les Amis du Christ.
- **Absences à ne pas combler en inventant :** pas de captures d'écran réelles des projets (les visuels actuels sont des illustrations génériques) ; pas de liens de démo ni de dépôts par projet (les liens pointent vers le profil GitHub) ; aucun témoignage ; problème, rôle, fonctionnalités et résultats non rédigés pour les projets autres que Polo ESATIC.
- Ancien brief de référence : `Mes_infos/prompt-claude-code-portfolio.md`. Le positionnement et le ton y restent valables avec les ajustements ci-dessus. Sa stack (Astro + Sanity) est écartée.

## Product Principles

1. **La preuve avant la promesse.** Chaque affirmation s'appuie sur un projet, une expérience ou un résultat réel. Une étude de cas vaut mieux que dix logos de technologies.
2. **Le recruteur d'abord, en moins d'une minute.** Le rôle, la spécialisation IA / data, le poste actuel, les projets phares et le moyen de contact doivent se trouver sans effort.
3. **Le métier avant la technique.** Chaque projet se raconte par le besoin, puis la solution, puis les choix techniques.
4. **Tout reste éditable.** Le contenu ne vit pas dans le code : il passe par le back-office, en français et en anglais.
5. **Spectaculaire, mais au service de la preuve.** Le mouvement attire et retient le regard ; il ne remplace jamais l'information (rôle, projets, CV) ni ne la ralentit.

## Accessibility & Inclusion

Cible de l'ancien brief, à conserver : contraste WCAG AA, navigation complète au clavier, focus visible, hiérarchie de titres correcte, images dimensionnées sans décalage de mise en page. Le site doit rester rapide sur une connexion mobile moyenne.
