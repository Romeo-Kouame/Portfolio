---
version: 1
slug: "src-app-lang-page-tsx"
primary_target: "src/app/[lang]/page.tsx"
related_targets: ["src/app/[lang]/projets/page.tsx","src/app/[lang]/projets/[slug]/page.tsx","src/app/[lang]/parcours/page.tsx","src/app/[lang]/a-propos/page.tsx","src/app/[lang]/contact/page.tsx","src/app/[lang]/cv/page.tsx"]
---

# Site portfolio public, Next.js (/, /projets, /projets/[slug], /parcours, /a-propos, /contact, /cv, /outils, /accessibilite, 404 ; /en/...)

Mode: Persuade. Visiteur : recruteur / CTO arrivé depuis LinkedIn ou un CV, 30 à 60 s, ordinateur ou mobile. Action principale : télécharger le CV. Secondaires : lire l'étude de cas Polo ESATIC, puis écrire (formulaire /api/contact).

Contenu : lu côté serveur dans la base (sections éditables dans /admin), secours dans src/data. Statuts, preuves, captures et témoignages affichés seulement quand saisis ; rien d'inventé. L'admin garde son propre style ; seul ProjectTile y est réutilisé en aperçu.

Décision du 17/12/2026 (propriétaire) : refaire tout le site public, « moderne et radieux », au niveau des galeries Awwwards / Godly, et surtout fluide. Rien n'est gardé du « vol du soir ». Échecs nommés : trop sombre ou néon, info noyée sous les effets, trop sage / template, lent ou saccadé. Icônes : Phosphor (duotone), extraites en SVG inline, sans dépendance. Animations : CSS sur transform/opacity uniquement, aucun lecteur Lottie / Rive / WebGL. Direction choisie sur la page de décision : « La notice de montage ». Aucune marque de jouet citée ni imitée (pas de logo sur les tenons, pas de figurine).

## Direction contract

THESIS: Le portfolio est une notice de montage. Chaque projet est un set avec sa notice : l'inventaire des pièces (la stack), des étapes numérotées et le modèle fini. La méthode de Roméo (le besoin, l'architecture, le développement, la production) se lit comme on monte une boîte : une pièce, une flèche, une place exacte. Il refuse le portfolio de dev sombre au héros coupé en deux et la grille de cartes égales.

OWN-WORLD: Page bleu ciel #AEE1FF réglée par une grille de tenons en pointillé ; encre #111 qui cerne tout ; rouge brique #E53935 réservé à la pièce nouvelle, donc à l'action principale ; jaune #FFCD00 pour l'inventaire et la dernière étape ; blanc papier pour les encadrés 1:1 ; gris plaque #D9D9D9 pour le déjà-monté, en fantôme ; bleu #147BD1 pour l'état actif. Briques isométriques en SVG à trois faces. Une section = un aplat bord à bord. Archivo seule : chiffres d'étape en 900, texte en 400. Icônes Phosphor duotone, contour d'encre et remplissage de couleur.

STORY: Le recruteur lit l'étape 1 (nom, rôle IA & données, disponibilité, promesse) et peut prendre le CV, la pièce rouge ; il voit la méthode se monter en quatre étapes illustrées par Polo ESATIC ; il ouvre les sets (projets réels, pièces = technologies) ; il voit le parcours empilé brique par brique ; la dernière étape, jaune, l'invite à écrire ou à télécharger le CV.

FIRST VIEWPORT: 1440×900 : barre (marque brique rouge et nom, liens en segments cernés, EN, CV). À gauche un « 1 » noir d'environ 19rem ; à sa droite « Notice n° 01 » puis le H1 (tagline) en Archivo 900 vers 5rem sur trois lignes. En haut à droite, l'encadré blanc « Pièces de ce set » (technologies réelles, ×n projets). Au centre-bas, une plaque grise où une brique rouge descend le long d'une flèche pointillée vers sa place. En bas à gauche : nom, rôle, disponibilité, « Télécharger le CV » (brique rouge) et « Écrire un message ».

SIGNATURE: la pièce nouvelle descend le long de sa flèche et se clipse à plat (CSS, transform seul, au chargement puis au défilement) ; survoler le CV clipse la brique du héros ; le déjà-monté reste en fantôme ; survoler une pièce de l'inventaire allume chaque set qui l'utilise.

FORM: challenger games-toys-physics-play-brick-build-instructions (verdict « competitive »), retenu par le propriétaire contre le candidat 4 assigné (« le tableau Isotype »). Disciplines gardées des refusés : la couleur est la feuille ; la légende pilote ; l'état est une marque, pas une teinte (livré = brique pleine, en cours = pointillé) ; le parcours sur un seul axe, rangé par date (le plus récent en haut de la tour). seed:bb918884721613ab

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
