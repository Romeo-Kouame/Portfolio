---
version: 1
slug: "src-pages-main-main-js"
primary_target: "src/pages/Main/Main.js"
related_targets: ["src/pages/Site/Home.js","src/pages/Site/Projects.js","src/pages/Site/ProjectDetail.js","src/pages/Site/Stack.js","src/pages/Site/Career.js","src/pages/Site/Contact.js","src/pages/Site/Socials.js"]
---

# Site portfolio multi-pages (/, /projets, /projets/:slug, /stack, /parcours, /contact, /reseaux)

Mode: Persuade. Visiteur : recruteur / CTO arrivé depuis LinkedIn ou un CV, 30 à 60 s, ordinateur ou mobile. Action principale : télécharger le CV (PDF). Secondaires : lire l'étude de cas d'un projet phare, puis contacter.

Contenu : projets phares (max 4, case « projet phare ») ; autres projets ; parcours en tableau (SAID = aujourd'hui) et formation ; compétences sans jauges ; contact (formulaire /api/contact). Retirés : Services, Réalisations. Gardés : FR/EN, nuit (défaut, l'identité du monde) et « aube » (variante claire). Statuts et preuves affichés seulement quand saisis. Captures de projet : figures quand l'admin en fournit. Notes de marge : la fiche de chaque projet (domaine, statut, preuve, technologies) vit en marge de son récit. Image d'aperçu LinkedIn dans le même monde. Animation ambitieuse demandée (référence motionsites.ai, décision du 23/11/2026) ; remplace le monde « dossier de spécification ».

Structure (décision du 24/11/2026) : barre de navigation vers des pages séparées — Projets (liste) et une page détaillée par projet, Stack par catégorie (Backend, Frontend, Bases de données, DevOps, Design et outils, Langues), Parcours, Contact, Réseaux (page dédiée) ; les liens de réseaux figurent aussi en icônes sous la photo de l'accueil. Effets demandés, inspirés de motionsites.ai : transitions entre pages (la « marée » qui monte et se retire, avec un sillage), défilement fluide à la molette et parallaxe, curseur lumineux et éléments magnétiques, titres révélés mot par mot. L'accueil garde le premier écran décrit ci-dessous ; les autres pages ouvrent sur un grand titre fin révélé, puis leur contenu sur la même eau.

## Direction contract

THESIS: Le portfolio est une eau de nuit qui s'illumine sous la main du visiteur : chaque geste laisse un sillage de plancton lumineux, comme les données que l'auteur fait circuler. Il refuse le portfolio sombre standard (grand titre sur vidéo + grille de cartes inclinables).

OWN-WORLD: Fond abysse #03060B, courant profond #0A1422, trace fantôme #1A2B3F, sillage électrique #1FB8FF, cyan luminescent #66F6FF, texte écume #EAF6FF. Lettres fines et lumineuses (Jost 200–300 en titrage, 400 en texte). Filets d'un pixel en trace fantôme ; aucune carte pleine, aucune ombre portée. La lumière n'est émise que par ce qui est actif : sillage, élément survolé, CV.

STORY: Le visiteur remue l'eau et voit la lumière répondre, comprend en un écran qui est l'auteur (nom, rôle, spécialité IA/data, poste actuel) et ce qu'il a construit (4 courants = 4 projets phares), croit à son niveau en lisant chaque étude de cas, puis télécharge le CV ou écrit.

FIRST VIEWPORT: Plein écran d'eau noire en mouvement (canvas de particules advectées par un champ de courant ; le pointeur ou le doigt y trace des sillages). Barre fine en haut : initiales, liens, FR/EN, nuit/aube, CV. Au centre, zone calme que les particules évitent : le nom en grand titre fin, le rôle, puis le bouton CV, point le plus lumineux de l'écran, et « Écrire un message ». En bas : les 4 projets phares en courants (nom, domaine, statut/preuve) ; tout en bas, un bandeau bilingue FR/EN qui défile.

FORM: La lagune phosphorescente, challenger reefs-bioluminescent-nocturnal-plankton-wake-stars, carte de tête d'un tour audacieux (re-roll 1, registre bolder), seed:136cfd35365dab89. Interaction signature : le sillage lumineux du pointeur, avec un sillage automatique au chargement pour les écrans tactiles. Grammaire de mouvement : « s'allumer » (la lumière monte puis s'apaise, ease-out exponentiel) ; les titres de projet s'allument avec un sillage qui se trace, le parcours est une ligne de lumière remplie par le défilement ; « animations réduites » fige l'eau en une image fixe.

Raises: (du trou noir) le centre reste une zone calme et lisible ; (du fanzine) une seule lumière réservée à l'action, le CV ; (de l'affiche tricontinentale) un bandeau bilingue FR/EN qui court en bas de l'écran.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
