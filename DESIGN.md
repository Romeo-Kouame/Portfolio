---
name: Adjoussou Roméo Kouamé — Portfolio
description: Un mur d'affiches du style typographique international, une seule grille, un seul rouge.
colors:
  paper: "#f2f2f0"
  ink: "#0a0a0a"
  red: "#e30613"
  red-ink: "#c8050f"
  on-red: "#ffffff"
  soft: "#5a5a5a"
  gray: "#b2b2b2"
  light: "#e0e0e0"
  rule: "rgba(10, 10, 10, 0.22)"
  success: "#1a7f37"
  ink-paper: "#0a0a0a"
  ink-ink: "#f2f2f0"
  ink-red-ink: "#ff3b30"
  ink-soft: "#a8a8a8"
  ink-gray: "#555555"
  ink-light: "#222222"
  ink-rule: "rgba(242, 242, 240, 0.24)"
typography:
  display:
    fontFamily: "Archivo, Archivo Fallback, Helvetica Neue, Arial, sans-serif"
    fontSize: "clamp(2.75rem, 15cqi, 8rem)"
    fontWeight: 800
    lineHeight: 0.9
    letterSpacing: "-0.03em"
  page-title:
    fontFamily: "Archivo, Archivo Fallback, Helvetica Neue, Arial, sans-serif"
    fontSize: "clamp(2.75rem, 14cqi, 8.5rem)"
    fontWeight: 800
    lineHeight: 0.88
    letterSpacing: "-0.03em"
  number:
    fontFamily: "Archivo, Archivo Fallback, Helvetica Neue, Arial, sans-serif"
    fontSize: "clamp(5rem, 40cqi, 16rem)"
    fontWeight: 800
    lineHeight: 0.88
  headline:
    fontFamily: "Archivo, Archivo Fallback, Helvetica Neue, Arial, sans-serif"
    fontSize: "clamp(1.75rem, 1.2rem + 2vw, 3rem)"
    fontWeight: 800
    lineHeight: 0.95
    letterSpacing: "-0.02em"
  poster-lead:
    fontFamily: "Archivo, Archivo Fallback, Helvetica Neue, Arial, sans-serif"
    fontSize: "clamp(2.5rem, 14cqi, 5.5rem)"
    fontWeight: 800
    lineHeight: 0.92
  poster:
    fontFamily: "Archivo, Archivo Fallback, Helvetica Neue, Arial, sans-serif"
    fontSize: "clamp(1.75rem, 14cqi, 3rem)"
    fontWeight: 800
    lineHeight: 0.92
  role:
    fontFamily: "Archivo, Archivo Fallback, Helvetica Neue, Arial, sans-serif"
    fontSize: "clamp(1.25rem, 1rem + 0.9vw, 1.75rem)"
    fontWeight: 400
    lineHeight: 1.25
  lede:
    fontFamily: "Archivo, Archivo Fallback, Helvetica Neue, Arial, sans-serif"
    fontSize: "clamp(1.25rem, 1.05rem + 0.6vw, 1.5rem)"
    fontWeight: 400
    lineHeight: 1.4
  figure:
    fontFamily: "Archivo, Archivo Fallback, Helvetica Neue, Arial, sans-serif"
    fontSize: "2rem"
    fontWeight: 800
    lineHeight: 1
  banner:
    fontFamily: "Archivo, Archivo Fallback, Helvetica Neue, Arial, sans-serif"
    fontSize: "clamp(2rem, 1.2rem + 3vw, 4rem)"
    fontWeight: 800
    lineHeight: 0.92
    letterSpacing: "-0.02em"
  numeral:
    fontFamily: "Archivo, Archivo Fallback, Helvetica Neue, Arial, sans-serif"
    fontSize: "clamp(2.5rem, 22cqi, 5rem)"
    fontWeight: 800
    lineHeight: 0.9
    letterSpacing: "-0.03em"
  title-s:
    fontFamily: "Archivo, Archivo Fallback, Helvetica Neue, Arial, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 800
    lineHeight: 1.1
    letterSpacing: "0.02em"
  name:
    fontFamily: "Archivo, Archivo Fallback, Helvetica Neue, Arial, sans-serif"
    fontSize: "1.375rem"
    fontWeight: 800
    lineHeight: 1
  intro:
    fontFamily: "Archivo, Archivo Fallback, Helvetica Neue, Arial, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 400
    lineHeight: 1.5
  body:
    fontFamily: "Archivo, Archivo Fallback, Helvetica Neue, Arial, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.5
  reading:
    fontFamily: "Archivo, Archivo Fallback, Helvetica Neue, Arial, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.6
  small:
    fontFamily: "Archivo, Archivo Fallback, Helvetica Neue, Arial, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 400
    lineHeight: 1.4
  ui:
    fontFamily: "Archivo, Archivo Fallback, Helvetica Neue, Arial, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 700
    lineHeight: 1
    letterSpacing: "0.06em"
  label:
    fontFamily: "Archivo, Archivo Fallback, Helvetica Neue, Arial, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 600
    lineHeight: 1.25
    letterSpacing: "0.08em"
  caption:
    fontFamily: "Archivo, Archivo Fallback, Helvetica Neue, Arial, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 600
    lineHeight: 1.25
    letterSpacing: "0.08em"
  micro:
    fontFamily: "Archivo, Archivo Fallback, Helvetica Neue, Arial, sans-serif"
    fontSize: "0.6875rem"
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: "0.06em"
spacing:
  pad: "clamp(1.25rem, 2.4vw, 2.5rem)"
  rail: "17rem"
  bar: "3.5rem"
  gap: "1.25rem"
rounded:
  none: "0"
---

# Design system

## Overview

Le site est une série d'affiches du style typographique international sur une seule grille modulaire. Tout est papier non imprimé, encre noire et un seul rouge signal. La structure se dessine en filets d'encre d'un pixel : des colonnes séparées par des filets verticaux, des rangées closes par des filets horizontaux. Chaque projet est une affiche de la série, avec sa propre géométrie d'arcs et de barres, et cette géométrie code des faits.

Décision du propriétaire du 28/11/2026 : « un design complètement différent, très en vogue, qui fait professionnel ». Ce monde remplace la « lagune phosphorescente » (canvas de plancton sur fond nuit).

## Colors

Trois couleurs portent la page ; les gris servent la lecture.

- **Papier** (#F2F2F0) : le fond de tout.
- **Encre** (#0A0A0A) : le texte, les filets, les barres des affiches, les boutons contour.
- **Rouge signal** (#E30613) : la sélection, l'action et le livré. Aplats seulement (bouton CV, carré de statut, arc d'un projet livré, onglet actif, bande d'invitation) ou très grand texte (le dernier mot de l'accroche). Texte blanc dessus à 4,9:1.
- **Rouge encre** (#C8050F) : le rouge des petits textes (lien actif, « Livré », erreurs), 5,4:1 sur le papier.
- **Doux** (#5A5A5A) : le texte secondaire, 6,2:1. Les gris #B2B2B2 et #E0E0E0 ne portent jamais de texte.
- **Vert de validation** (#1A7F37) : réservé à l'admin (projet aux preuves complètes, enregistrement réussi) ; jamais sur le site public.
- **Filet léger** (encre à 22 %) : séparateurs à l'intérieur d'un tableau ou d'une liste ; les filets de structure restent en encre pleine.

Variante **encre** (thème sombre, seulement quand le visiteur le choisit ; toute première visite s'ouvre sur le papier, l'identité) : papier #0A0A0A, encre #F2F2F0, rouge encre #FF3B30, doux #A8A8A8. Le rouge d'aplat ne change pas.

### Named Rules

**The One Red Rule.** Le rouge marque ce qui est choisi, ce qui agit, ce qui est livré. Jamais de décor rouge, jamais deux rouges différents dans un même composant.

**The One Red Action Rule.** Un seul aplat rouge d'action par écran : le CV du héros sur l'accueil, celui des coordonnées sur Contact, l'invitation sur une étude de cas. Le CV de la colonne et celui de la barre mobile sont en contour ; les liens « Lire l'étude de cas » des affiches sont en encre (flèche rouge) ; les chiffres-affiches et la date du poste actuel sont en encre.

**The Visible Link Rule.** Ce qui agit le montre, ce qui nomme ne le montre pas. Tout lien porte un soulignement ou une flèche : → pour une page du site (une carte entière porte une flèche → dans son coin), ↗ seulement pour un lien qui quitte le site (« Voir le site en ligne », « Code source ») ; tout bouton dit ce qu'il fait (« English », « Mode sombre », « Copier », « Menu ») ; les étiquettes non cliquables sont en gris doux, jamais soulignées ni encadrées. Aucun petit texte en capitales sous 13 px.

**The Facts Geometry Rule.** La composition d'un projet (Mark) n'invente rien : la grande forme est rouge seulement si le projet est livré (rayures rouges : en cours ; trame de points à 50 % : prototype ou concept ; trame à 20 % : statut non saisi, pour ne rien affirmer), le nombre de barres est le nombre de technologies (1 à 5), la disposition vient de l'adresse du projet et ne change jamais.

## Typography

Une seule famille, **Archivo** (grotesque de la lignée Akzidenz, auto-hébergée, variable en graisse 100 à 900 et en largeur 62 à 125 %), avec un repli Arial calibré à ses métriques.

- Titres et noms en **capitales grasses condensées** (800 ; largeur 82 % pour l'accroche et les titres de page, 85 % pour les titres d'affiche, de bande et d'invitation), interlignage serré (0,88 à 0,95), approche négative ; leur taille suit la largeur de leur cellule (unités `cqi`) pour qu'un mot ne se coupe jamais.
- Étiquettes en **petites capitales espacées** (600, +0,08em) : intitulés de colonne, de fiche, de tableau.
- Texte courant fer à gauche, 400, 1rem à 1,0625rem ; récit d'étude de cas sur 42rem au plus.
- Chiffres tabulaires partout où ils s'alignent (dates, compteurs, étapes).
- Espaces fines insécables en français, y compris dans le contenu de l'admin.

## Layout

- **Ordinateur (1100 px et plus)** : une colonne de navigation (rail, 17rem, collante) : le nom, puis le menu en premier (quatre rangées de 3rem entre filets épais, carré vide devant chaque page et carré rouge devant la page active, flèche à droite, rangée inversée en encre au survol), puis le portrait cadré au carré sur toute la largeur du rail, posé sur un filet rouge de 6px, les préférences nommées (« English » / « Français », « Mode sombre » / « Mode clair »), le statut sans cadre, le bouton CV en contour. Le contenu à droite.
- **Grille visible** : la touche G superpose la grille de 12 colonnes en bandes rouges très claires (jamais pendant la saisie) ; le pied de page le signale sur les appareils à clavier.
- **Accueil** : premier écran (78 % de la hauteur, composé depuis le haut comme une affiche) en trois cellules séparées par des filets (accroche et actions ; affiche du projet phare ; liste des autres projets phares avec leurs petites affiches), puis une rangée de faits en trois cellules (aujourd'hui, stack principale, formation ; le contact est dans le pied de page juste dessous). Sous la liste des phares, les noms des autres projets en liens (masqués sur téléphone). Sous 1280 px, la liste passe sous l'accroche.
- **Projets** : en-tête (titre géant, introduction, filtres) ; à droite de « Projets phares », la légende des affiches (livré, en cours, statut à venir, une barre par technologie) ; le mur des projets phares à échelle inégale (le premier en grande affiche sur trois rangées, les autres plus petits à côté ; une seule colonne sous 900 px) ; les autres projets en registre (nom, domaine, technologies, preuve, petite affiche, flèche).
- **Étude de cas** : fil d'Ariane (« Projets / nom »), en-tête en deux cellules (logo du projet s'il existe, titre et sous-titre, boutons contour « Voir le site en ligne ↗ » et « Code source » quand ils existent ; grande composition), puis une rangée de chiffres-affiches (saisis dans l'admin, « valeur | libellé », en encre), puis fiche de faits et sommaire collants à gauche, récit à droite (un paragraphe de plus de 70 mots et de trois phrases ou plus se lit en liste de ses phrases, puces carrées rouges) ; le schéma en étapes numérotées sous un trait épais (le premier en rouge), sur une seule ligne jusqu'à sept étapes au-delà de 75rem, quatre par ligne en dessous, deux sur téléphone ; la bande rouge d'invitation ; les projets voisins.
- **Parcours** : poste actuel encadré, registres de l'expérience et de la formation, puis la stack en colonnes par domaine avec, pour chaque technologie, des barres qui comptent les projets qui l'utilisent (lien vers ces projets).
- **Contact** : en-tête, formulaire et coordonnées côte à côte, bouton CV ; le pied de page y perd sa cellule contact (trois cellules).
- **Pied de page** : quatre cellules (contact, menu, dernier projet, copyright).
- **Moins de 1100 px** : le rail devient une barre (nom avec la page courante en rouge encre dessous, CV, bouton « Menu » / « Fermer ») et un tiroir plein écran (page dessous verrouillée) qui reprend le menu en rangées ; le bouton garde la même largeur pour « Menu » et « Fermer ». **Moins de 720 px** : une colonne, filets horizontaux entre cellules, onglets fixes en bas (le courant marqué d'un carré rouge).

## Elevation & Depth

Aucune. Pas d'ombre, pas de flou, pas de dégradé, pas de rayon. La profondeur vient de l'épaisseur des traits (1px pour la structure, 2px pour un bouton ou le cadre du poste actuel, 6px pour une étape du schéma) et des aplats.

## Shapes

Rayon nul partout. Les seules courbes sont celles des affiches : quarts et demi-disques, anneaux concentriques.

## Components

- **Bouton rouge** : aplat rouge, capitales blanches ; au survol ou au focus, une barre blanche apparaît à droite (l'état actif des affiches).
- **Bouton contour** : trait d'encre de 2px ; au survol, il se remplit d'encre.
- **Lien flèche** : petites capitales soulignées à 0,4em, flèche rouge qui avance de 3px au survol.
- **Affiche (Mark)** : composition SVG 120 × 120 en arcs, barres et trames, suivant la règle de la géométrie des faits. Les barres montent une fois à l'arrivée (640 ms, 70 ms d'écart).
- **Affiche de projet** : date et statut, nom en capitales, composition (ou capture si l'admin en a une), domaine, preuve, lien ; cadre d'encre qui devient rouge au survol.
- **Registre** : rangées entre filets ; le nom passe au rouge encre au survol.
- **Fiche de faits** : couples étiquette / valeur entre filets légers.
- **Statut** : boîte au trait d'encre, carré rouge (gris si non disponible).
- **Champ** : trait d'encre, rayon nul ; au focus, contour rouge de 2px ; erreur sous le champ en rouge encre.
- **Onglets mobiles** : quatre entrées, carré vide au repos, carré rouge plein pour la page courante.

## Motion

Peu de mouvement, toujours sur la grille : les barres des affiches montent une fois ; un changement de page balaie la grille de gauche à droite (View Transitions, 380 ms) ; papier et encre s'échangent de haut en bas ; la langue en fondu court. Le titre d'un projet glisse de son affiche à son étude de cas ; quand on filtre, chaque affiche glisse vers sa nouvelle cellule (420 ms). Avec « animations réduites », tout est immédiat.

## Do's and Don'ts

### Do:

- **Do** poser chaque nouvel élément sur la grille, entre des filets d'encre.
- **Do** coder des faits dans la géométrie, jamais du décor.
- **Do** garder le rouge pour la sélection, l'action et le livré.

### Don't:

- **Don't** ajouter d'ombre (y compris un aplat décalé qui en joue le rôle), de rayon, de dégradé ou de flou. Seule exception : la grille de la touche G, un outil superposé, dessinée en bandes répétées.
- **Don't** introduire une seconde famille de caractères ni une seconde couleur d'accent.
- **Don't** mettre du texte en gris clair (#B2B2B2, #E0E0E0).
- **Don't** couper un titre au milieu d'un mot : sa taille suit sa cellule.
- **Don't** afficher de jauges ou de pourcentages de compétences.

## Provenance des images

- **Portrait** : photo fournie par le propriétaire (src/assets/images/profil.jpeg ou l'admin), affichée en noir et blanc.
- **Logo d'AUKAZ** : icône officielle du site du projet, https://aukaz.ci/favicon-512.png, récupérée le 28/11/2026 à la demande du propriétaire (src/assets/projects/aukaz-logo.png). Affichée en encre (niveaux de gris), comme tout logo de projet, pour ne faire entrer aucune autre couleur que le rouge.
- **Images de partage** : générées au build par scripts/prerender.mjs (Archivo, papier, encre, rouge), aucune image externe.
