---
version: 1
slug: "src-pages-main-main-js"
primary_target: "src/pages/Main/Main.js"
related_targets: []
---

# Page d'accueil (/)

Mode: Persuade. Visiteur : recruteur / CTO arrivé depuis LinkedIn ou un CV, 30 à 60 s, ordinateur au bureau ou mobile. Action principale : télécharger le CV (PDF). Secondaires : lire l'étude de cas d'un projet phare, puis contacter.

Contenu : projets phares (max 4, case « projet phare » dans l'admin) en sections numérotées ; autres projets en liste compacte ; parcours (SAID = maintenant) et formation ; compétences groupées sans jauges ; contact (formulaire existant /api/contact). Supprimé : Services, Réalisations, 8 palettes. Gardé : FR/EN, clair (défaut) / sombre. Statuts de projet affichés seulement quand saisis (seul Polo ESATIC = livré). Images de projet : figures légendées quand l'admin en fournit, rien sinon.

## Direction contract

THESIS: Le portfolio est un dossier technique bien tenu : un document numéroté que l'on parcourt par son sommaire. Il refuse le schéma de catégorie « grande photo + accroche + grille de cartes projets ».

OWN-WORLD: Papier blanc pur, encre presque noire, gris de note de marge, un seul bleu de correction (liens, numéros de section, action CV, repère de lecture). Composants : bloc de contrôle du document (auteur, version, date), sommaire en tableau réglé, sections §n, tableaux de spécification à filets, figures légendées « Figure n.m », annexes. Pas d'ombres, pas d'arrondis, pas de dégradés.

STORY: Le visiteur comprend en un écran qui est l'auteur et ce qu'il a construit, croit à son niveau parce que chaque projet est documenté comme une spec (besoin, solution, choix, preuve), et télécharge l'Annexe A (CV) ou écrit via le formulaire.

FIRST VIEWPORT: Barre de document (référence, sections, FR/EN, clair/sombre, bouton CV). Colonne de marge gauche : index des sections. Colonne principale : bloc auteur avec petite photo, nom en grand titre, résumé de 3 lignes, puis le sommaire des 4 projets phares (§1 à §4, une ligne chacun avec domaine et preuve), puis le bouton « Annexe A — Télécharger le CV (PDF) » visible sans défiler.

FORM: Dossier de spécification, position 1 de ma liste ordonnée (IMPECCABLE’S PICK), seed:136cfd35365dab89. Interaction signature : l'index de marge suit la section en cours de lecture et chaque entrée y mène ; sur mobile, une barre fixe garde la référence de section et le bouton CV.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
