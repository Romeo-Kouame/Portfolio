---
version: 1
slug: "src-app-lang-page-tsx"
primary_target: "src/app/[lang]/page.tsx"
related_targets: ["src/app/[lang]/projets/page.tsx","src/app/[lang]/projets/[slug]/page.tsx","src/app/[lang]/parcours/page.tsx","src/app/[lang]/a-propos/page.tsx","src/app/[lang]/contact/page.tsx","src/app/[lang]/cv/page.tsx"]
---

# Site portfolio public, Next.js (/, /projets, /projets/[slug], /parcours, /a-propos, /contact, /cv ; /en/...)

Mode: Persuade. Visiteur : recruteur / CTO arrivé depuis LinkedIn ou un CV, 30 à 60 s, ordinateur ou mobile. Action principale : télécharger le CV. Secondaires : lire l'étude de cas Polo ESATIC, puis écrire (formulaire /api/contact).

Contenu : lu côté serveur dans la base (sections éditables dans /admin), secours dans src/data. Statuts, preuves, captures et témoignages affichés seulement quand saisis ; rien d'inventé.

Décision du 16/12/2026 (propriétaire) : refaire le projet complet dans un style très joli, avec du motion design et des animations fortes, construction directe (« tu connais, vas-y »). Remplace le monde « le guichet ». La page de décision n'a pas été ouverte : le propriétaire a demandé d'avancer sans validation intermédiaire.

## Direction contract

THESIS: Le portfolio est une soirée au-dessus du Plateau, à Abidjan : des milliers de roussettes s'envolent au crépuscule, et ce même vol, d'abord en désordre, s'assemble en plan, en ville, puis en orbite régulière. C'est la méthode de Roméo rendue visible, du besoin au logiciel en production. Il refuse le héros coupé en deux et la rangée de cartes égales.

OWN-WORLD: La couleur de page est l'heure qu'il est. Crépuscule d'harmattan (abricot brumeux #F3B483, encre #141A26), nuit (#0F1A2B, texte #FBE9D7), petit matin (bleu de brume #C9D7DB), lever (orange soleil #FF8150). Chaque section est peinte bord à bord dans son heure. Un seul disque : le soleil. Une seule masse : la ligne de toits du Plateau, sur laquelle se posent les actions. Mona Sans seule, dont l'axe de largeur est la voix : très étendue pour les titres, normale pour lire.

STORY: Le visiteur lit la promesse dans le ciel, télécharge le CV ou descend ; il voit le vol prendre forme en quatre temps illustrés par un vrai projet ; il découvre qui parle, les projets réels en grands panneaux, la trajectoire par années, puis le soleil se lève sur l'invitation à écrire.

FIRST VIEWPORT: Ciel plein écran (WebGL), grand soleil à droite du centre, le vol qui le traverse en diagonale. L'accroche, très étendue, occupe la largeur du ciel en haut à gauche sur trois lignes. En bas, la ligne de toits sombre porte le nom, le rôle, la disponibilité et, à droite, « Télécharger le CV » (soleil) et « Écrire un message ». Menu en une ligne au-dessus du ciel.

SIGNATURE: le vol est vivant : il s'écarte autour du pointeur, s'affole au clic, et change de formation avec le défilement.

FORM: Le vol du soir sur le Plateau, candidat 6 de la liste ordonnée (tirage). Relevés nommés : une page réglée par un seul arc (pli courbe) ; des masses avec inertie, jamais de valeur instantanée (pont de vumètres) ; l'ordre d'importance fait la navigation (affiche de bal). seed:69e7f6b12a806c8f

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
