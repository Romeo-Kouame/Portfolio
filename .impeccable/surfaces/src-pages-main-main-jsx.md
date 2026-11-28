---
version: 1
slug: "src-pages-main-main-jsx"
primary_target: "src/pages/Main/Main.jsx"
related_targets: ["src/pages/Site/Home.jsx","src/pages/Site/Projects.jsx","src/pages/Site/ProjectDetail.jsx","src/pages/Site/Career.jsx","src/pages/Site/Stack.jsx","src/pages/Site/Contact.jsx","src/pages/Cv/CvPage.jsx"]
---

# Site portfolio multi-pages (/, /projets, /projets/:slug, /parcours, /contact, /cv)

Mode: Persuade. Visiteur : recruteur / CTO arrivé depuis LinkedIn ou un CV, 30 à 60 s, ordinateur ou mobile. Action principale : télécharger le CV (PDF). Secondaires : lire l'étude de cas d'un projet phare, puis contacter.

Contenu : accroche éditable ; projets phares (max 4) et autres projets ; étude de cas par projet (besoin, architecture, solution, difficultés, résultat, schéma) ; parcours en registre et stack par domaine ; contact (formulaire /api/contact, coordonnées) ; CV imprimable /cv. FR/EN. Statuts, preuves, captures et témoignages affichés seulement quand saisis dans l'admin ; rien d'inventé.

Décision du 28/11/2026 (propriétaire) : « un design complètement différent, très en vogue, qui fait professionnel ». Le monde « lagune phosphorescente » est remplacé. Sur la page de décision, le propriétaire a choisi le challenger « Mur d'affiches suisses » (competitive) face à la direction tirée « Pagne d'Abidjan ». Structure gardée : trois entrées (Projets, Parcours avec la stack, Contact avec les réseaux), toutes les fonctions de la seconde passe (filtres, sommaire, invitation au contact, CV HTML, pré-rendu, mesure).

## Direction contract

THESIS: Le portfolio est une série d'affiches du style typographique international sur une seule grille : chaque projet a sa propre géométrie d'arcs et de barres, et cette géométrie code des faits (livré, technologies, preuves). Il refuse le portfolio sombre à effets et le gabarit héros-centré plus rangée de cartes égales.

OWN-WORLD: Papier non imprimé #F2F2F0, encre noire #0A0A0A, un seul rouge signal #E30613 pour la sélection, l'action et le livré ; gris neutre #B2B2B2 et clair #E0E0E0, trames de points à 20 et 50 %. Grotesque (Archivo) : titres en capitales grasses très serrées, étiquettes en petites capitales espacées, texte courant fer à gauche. Filets d'encre d'un pixel entre colonnes et rangées ; aucune ombre, aucun rayon, aucun dégradé. Boutons : rouge plein, contour encre, l'actif gagne une barre blanche.

STORY: Le visiteur lit en une colonne qui est l'auteur et ce qu'il apporte, voit sur l'affiche du projet phare une preuve chiffrée, croit à sa méthode en parcourant la série et une étude de cas, puis télécharge le CV ou écrit.

FIRST VIEWPORT: Sur ordinateur, quatre colonnes séparées par des filets. Colonne 1 : nom en capitales, portrait en noir et blanc, navigation verticale (active en rouge), langue/thème, boîte « Statut » avec la disponibilité. Colonne 2, la plus large : l'accroche en capitales grasses géantes, le rôle en phrase, le bouton rouge « Télécharger le CV » et le bouton contour « Écrire un message », lien vers l'étude de cas phare. Colonne 3 : l'affiche du projet phare (date, nom, sous-titre, grande composition arc rouge et barres, preuve, lien). Colonne 4 : les autres projets phares en liste, chacun avec sa petite composition. Sous un filet, la rangée : poste actuel, accès, coordonnées.

FORM: Mur d'affiches suisses (catalog challenger design-canon-swiss-grid-poster-wall), choisi par le propriétaire contre la direction tirée n° 3. seed:cabe1abb45dba938

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
