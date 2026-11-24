---
name: Adjoussou Roméo Kouamé — Portfolio
description: Une lagune de nuit dont le plancton s'allume sous la main du visiteur.
colors:
  abyss: "#03060b"
  trace: "#1a2b3f"
  wake: "#1fb8ff"
  lume: "#66f6ff"
  foam: "#eaf6ff"
  mist: "#93acc2"
  veil: "rgba(3, 6, 11, 0.58)"
  error: "#ff8f80"
  dawn-abyss: "#ecf4fa"
  dawn-trace: "#b4c7d6"
  dawn-wake: "#0068be"
  dawn-lume: "#00519b"
  dawn-foam: "#06121f"
  dawn-mist: "#3f5568"
  dawn-veil: "rgba(236, 244, 250, 0.8)"
  dawn-error: "#b3261e"
typography:
  page-title:
    fontFamily: "Jost, Segoe UI, system-ui, sans-serif"
    fontSize: "clamp(3rem, 1.6rem + 7vw, 8.5rem)"
    fontWeight: 200
    lineHeight: 0.95
    letterSpacing: "-0.035em"
  display:
    fontFamily: "Jost, Segoe UI, system-ui, sans-serif"
    fontSize: "clamp(2.6rem, 1.2rem + 6vw, 6rem)"
    fontWeight: 200
    lineHeight: 1
    letterSpacing: "-0.02em"
  title:
    fontFamily: "Jost, Segoe UI, system-ui, sans-serif"
    fontSize: "clamp(2.4rem, 1.3rem + 4.4vw, 5.5rem)"
    fontWeight: 200
    lineHeight: 1.02
    letterSpacing: "-0.025em"
  headline:
    fontFamily: "Jost, Segoe UI, system-ui, sans-serif"
    fontSize: "clamp(2.2rem, 1.4rem + 3vw, 4rem)"
    fontWeight: 200
    lineHeight: 1.05
    letterSpacing: "-0.015em"
  row:
    fontFamily: "Jost, Segoe UI, system-ui, sans-serif"
    fontSize: "clamp(1.6rem, 1rem + 2vw, 2.8rem)"
    fontWeight: 200
    lineHeight: 1.1
  card:
    fontFamily: "Jost, Segoe UI, system-ui, sans-serif"
    fontSize: "1.6rem"
    fontWeight: 300
    lineHeight: 1.15
  lede:
    fontFamily: "Jost, Segoe UI, system-ui, sans-serif"
    fontSize: "1.3rem"
    fontWeight: 300
    lineHeight: 1.55
  body:
    fontFamily: "Jost, Segoe UI, system-ui, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 400
    lineHeight: 1.65
  ui:
    fontFamily: "Jost, Segoe UI, system-ui, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 500
    letterSpacing: "0.02em"
  label:
    fontFamily: "Jost, Segoe UI, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.45
rounded:
  hairline: "2px"
  sm: "4px"
  md: "6px"
  full: "50%"
  pill: "999px"
spacing:
  gutter: "clamp(1rem, 4vw, 3.5rem)"
  bar: "4rem"
  row: "1.5rem"
  stack: "2.5rem"
  section: "3.5rem"
  band: "7rem"
components:
  button-lamp:
    backgroundColor: "{colors.foam}"
    textColor: "{colors.abyss}"
    typography: "{typography.ui}"
    rounded: "{rounded.md}"
    padding: "0 1.6rem"
    height: "3.25rem"
  button-outline:
    backgroundColor: "transparent"
    textColor: "{colors.foam}"
    typography: "{typography.ui}"
    rounded: "{rounded.md}"
    padding: "0 1.4rem"
    height: "3rem"
  button-outline-hover:
    backgroundColor: "{colors.wake}"
    textColor: "{colors.abyss}"
  link-ghost:
    textColor: "{colors.foam}"
    padding: "0 0 0.15rem"
  input-field:
    backgroundColor: "{colors.veil}"
    textColor: "{colors.foam}"
    rounded: "{rounded.md}"
    padding: "0.75rem 0.9rem"
  segmented-toggle-on:
    backgroundColor: "{colors.trace}"
    textColor: "{colors.foam}"
    rounded: "{rounded.md}"
    height: "2.25rem"
  nav-link-active:
    textColor: "{colors.foam}"
  current-item:
    textColor: "{colors.foam}"
    padding: "1.1rem 0 1.4rem"
  door-row:
    textColor: "{colors.foam}"
    padding: "1.8rem 0"
  project-card:
    backgroundColor: "{colors.veil}"
    textColor: "{colors.foam}"
    typography: "{typography.card}"
    rounded: "{rounded.md}"
    padding: "1.4rem 1.5rem 1.5rem"
  project-card-hover:
    textColor: "{colors.lume}"
  tag-pill:
    textColor: "{colors.mist}"
    rounded: "{rounded.pill}"
    padding: "0.15rem 0.55rem"
  portrait:
    rounded: "{rounded.md}"
    width: "clamp(6rem, 4.4rem + 4.4vw, 8rem)"
  row-hover:
    textColor: "{colors.lume}"
  social-icon:
    backgroundColor: "transparent"
    textColor: "{colors.mist}"
    rounded: "{rounded.full}"
    size: "2rem"
  social-icon-hover:
    textColor: "{colors.lume}"
  social-row-icon:
    textColor: "{colors.foam}"
    rounded: "{rounded.full}"
    size: "3.5rem"
  tech-item:
    textColor: "{colors.foam}"
    padding: "1.6rem 1.25rem 1.5rem 0"
  current-node-lit:
    backgroundColor: "{colors.lume}"
    rounded: "{rounded.full}"
    size: "9px"
  flow-node-lit:
    backgroundColor: "{colors.lume}"
    rounded: "{rounded.full}"
    size: "11px"
---

# Design System: Adjoussou Roméo Kouamé — Portfolio

## Overview

**Creative North Star: "La lagune phosphorescente"**

Le site est une eau de nuit. Toute la page repose sur un champ de plancton peint sur un canvas fixe : des milliers de points émissifs, semés le long des lignes d'un courant, dérivent en filaments avec de l'eau noire entre eux. Le pointeur ou le doigt y laisse un sillage, un ruban de lumière à tête vive qui s'éteint en quelques secondes ; à l'arrivée, après un silence, et à chaque changement de page, un sillage fantôme traverse l'eau pour qu'un écran tactile ou une capture montre toujours le mécanisme. Le texte flotte au-dessus dans des zones calmes où le plancton s'efface.

La lumière n'est jamais décorative : elle est émise par ce qui est actif. Le sillage, l'élément survolé, le titre qui arrive, le courant qui s'allume nœud par nœud, et le bouton CV, seule lampe permanente de l'écran. Tout le reste est fait de lettres fines couleur écume, de gris de brume et de filets d'un pixel en trace fantôme. Aucune surface opaque, aucune ombre d'élévation, aucune image d'ambiance : l'atmosphère est entièrement produite en code. Le curseur reste celui du système, partout ; la main du visiteur ne se voit que par le sillage qu'elle laisse dans l'eau.

Le site est une suite de pages qui partagent la même eau. Changer de page, c'est une marée : l'eau noire monte sur la page avec une lisière de lumière, la page change derrière elle, puis l'eau redescend. Chaque page s'ouvre sur un très grand titre fin et une phrase en brume, puis se lit en rangées séparées par des filets ; seuls les projets se présentent en cartes de verre d'eau (filet trace, fond voile), chacune avec sa capture ou sa propre signature de sillage. Le monde a deux temps : la nuit est l'identité et le défaut ; l'aube en est la variante claire, où les lueurs deviennent une encre bleue et le plancton une poussière grise plus rare. Le mouvement est ambitieux mais jamais bloquant, et « animations réduites » fige tout : pas de marée, textes affichés, courants allumés d'emblée, eau en image fixe.

**Key Characteristics:**
- Fond d'eau animé plein écran, plancton émissif sur courants, sillage au pointeur.
- Une seule lampe permanente : le bouton CV.
- Lettres fines (Jost 200 à 300) en titrage, 400 en texte, 500 pour l'interface.
- Filets d'un pixel, aucune surface opaque ni ombre d'élévation ; les cartes de projet sont un filet sur voile translucide.
- Grammaire de mouvement unique : la lumière monte puis s'apaise, sur une seule courbe ; seule la marée qui recouvre la page accélère.
- Pages en rangées (portes, réseaux, registre) et projets en cartes : grand titre, phrase en brume, puis des éléments qui s'allument au survol.
- Les listes ordonnées (stack, schéma d'étude de cas) sont des courants de lumière dont les nœuds s'allument en séquence.
- Curseur natif partout.
- Nuit par défaut, aube en variante claire symétrique.

## Colors

Une nuit presque noire tirée vers le bleu, deux cyans électriques réservés à la lumière émise, une écume pâle pour lire.

### Primary
- **Cyan luminescent** (lume): la lumière active. Nom de rangée ou de carte survolé, bordure de carte survolée, preuve livrée (« Livré · 138 tests »), compteur « N projets » d'une technologie, numéros d'étape du schéma, nœuds allumés des courants, tête de la signature de projet, cadre du portrait au survol, intertitres de détail, filet qui balaie une rangée survolée, lisière de la marée, contour de focus, cœur du plancton excité, lien actif du menu mobile.
- **Sillage électrique** (wake): la lumière en mouvement. Trait SVG sous chaque titre de projet, bordure des boutons contour, fond de leur survol, halo de la lisière de marée, séparateurs du bandeau, départ des dégradés (ligne de parcours, segments de courant, queue de la signature de projet), plancton au repos sur le canvas.

### Neutral
- **Abysse** (abyss): le fond, l'eau, la nappe de la marée, la barre du haut (en dégradé vers la transparence), le menu mobile plein écran et l'encre du bouton CV.
- **Écume** (foam): texte principal, titres, noms de rangées au repos, lien de barre actif, et fond plein du bouton CV, la seule surface claire de la nuit.
- **Brume** (mist): texte secondaire, phrases d'introduction des pages, étiquettes, dates, domaine, flèches de rangée au repos, icônes sociales au repos, liens de navigation au repos.
- **Trace fantôme** (trace): tous les filets d'un pixel, contour des icônes rondes, bordure et cadre du portrait au repos, bordure des cartes de projet et de leurs étiquettes, courants faibles de la signature, segments de courant éteints, bordures de champs, état actif du sélecteur de langue, barre de défilement.
- **Voile** (veil): le voile translucide posé sous la colonne de lecture des bandes, sous les champs et dans les cartes de projet, pour que l'eau reste visible à travers.
- **Corail d'erreur** (error): bordure de champ invalide et message d'échec du formulaire, rien d'autre.

### Aube (variante claire)
Les mêmes rôles, inversés : abysse devient un ciel pâle (dawn-abyss), écume devient une encre marine (dawn-foam), sillage et lumière deviennent deux bleus d'encre (dawn-wake, dawn-lume), la brume s'assombrit (dawn-mist) pour garder le contraste AA. Le plancton passe en gris bleuté, densité 0,45, sans mélange additif. La marée de l'aube est une nappe de ciel pâle à lisière d'encre.

### Named Rules
**The Emitted Light Rule.** La couleur lumineuse (lume, wake, et toute lueur) n'apparaît que sur ce qui est actif, en mouvement, allumé ou survolé. Un élément au repos est écume, brume ou trace. Seules exceptions : les preuves chiffrées (preuve livrée, « N projets », numéros d'étape), écrites en lume comme une lumière déjà allumée par le travail, et le sillage dessiné de la signature de projet.

**The One Lamp Rule.** Le bouton CV est le seul élément à fond écume plein et le seul à briller en permanence (cta-glow), une fois par écran. Aucune autre surface ne reçoit un fond clair ni une lueur au repos.

**The Calm Water Rule.** Tout bloc de lecture porte une zone calme (data-calm) : le plancton qui passe derrière tombe à 12 % d'opacité (5 % s'il est excité), et le sillage s'interrompt (gerbe, cœur et tête), sur une marge de 24 px. Les bandes de lecture ajoutent un voile horizontal (transparent, voile à 12 %, voile à 88 %, transparent). Aucun texte ne se pose sur l'eau vive.

## Typography

**Display Font:** Jost variable 100–900, auto-hébergée (avec Segoe UI, system-ui)
**Body Font:** Jost (même famille)

**Character:** Une seule géométrique, utilisée comme de la lumière : très fine et grande pour les titres, qui semblent tracés au néon éteint, plus pleine pour le texte courant. Toute la hiérarchie se fait par la graisse et la taille, jamais par une seconde famille.

### Hierarchy
- **Page title** (200, clamp 3–8.5rem, 0.95, -0.035em): titre d'ouverture de chaque page (Projets, Stack, Parcours, Réseaux). Ses mots montent du masque à l'arrivée.
- **Display** (200, clamp 2.6–6rem, 1): le nom dans le héros et la phrase de clôture qui ouvre la page Contact (14ch, text-wrap: balance).
- **Title** (200, clamp 2.4–5.5rem, 1.02, -0.025em): titre de la page d'étude de cas, 18ch au plus, suivi de son sillage SVG.
- **Headline** (200, clamp 2.2–4rem, 1.05): titres de bande sur l'accueil (les portes vers les pages).
- **Row** (200, clamp 1.6–2.8rem, 1.1): nom dans une rangée. La famille varie selon le rôle de la rangée, toujours en 200 : porte d'accueil (2–4rem), réseau (1.8–3.25rem), pager et catégorie de stack (1.6–3rem).
- **Lede** (300, 1.3rem, 1.55): chapeau d'étude de cas, 34em. Passe à 400 et 1.0625rem sous 480 px. L'introduction de page est sa sœur : 300, clamp 1.1–1.35rem, brume, 48ch.
- **Body** (400, 1.125rem, 1.65): texte courant ; paragraphes de détail à 1.0625rem, 36em.
- **UI** (500, 0.9375rem): nom dans la barre, boutons, intertitres de détail (1rem, couleur lume).
- **Label** (400, 0.875rem): dates, termes de fiche, description d'une technologie, légendes, bandeau défilant, couleur brume.

- **Card** (300, 1.6rem, 1.15): nom dans une carte de projet. La carte phare passe en 200, clamp 1.8–2.4rem.

Les noms de technologie et de projet phare du héros sont en 300 (1.35rem et 1.3rem) : petits titres de grille, pas des rangées. Le titre du schéma d'étude de cas est en 200 (clamp 1.6–2.4rem) ; ses numéros d'étape en Label lume, chiffres tabulaires. Les intitulés de groupe de cartes (« Projets phares ») sont en 400 1.25rem brume, sans capitales ni espacement.

### Named Rules
**The Thin Light Rule.** Quatre graisses seulement : 200 pour tout ce qui s'affiche en grand (pages, nom, rangées), 300 pour les chapeaux, introductions et petits titres, 400 pour lire, 500 pour agir. Jamais de 600 ou plus.

**The Justified Prose Rule.** Seule la prose d'étude de cas est justifiée (chapeau et paragraphes de détail), avec césure automatique pilotée par la langue du document (hyphenate-limit-chars 7 3 3) et une mesure en em (34em le chapeau, 36em le détail), car le « 0 » étroit de Jost fait déborder une mesure en ch. Introductions de page, chapeau de contact et textes courts restent alignés au début. Sous 720 px, la mesure est trop courte : le chapeau et le détail repassent alignés au début, sans justification.

## Layout

Le site est une coquille commune (barre fixe, eau, pied de page avec la navigation complète) et sept pages : accueil, index des projets, étude de cas, stack, parcours, contact, réseaux. La barre du haut est fixe, haute de 4rem, en dégradé de l'abysse vers la transparence ; le lien de la page courante y est marqué.

L'accueil garde le héros plein écran (100svh) en trois rangs : la zone calme centrée (60rem au plus) avec portrait, icônes sociales dessous et statut, nom, rôle, actions ; puis les quatre courants (projets phares) en grille de quatre colonnes au pied ; puis le bandeau bilingue bord à bord. Sous le héros, une bande de portes mène aux pages (padding haut 6rem). Sur un écran de 960 px de haut ou moins (721 px de large au moins), l'invite disparaît et l'identité se resserre ; à 920 px de haut ou moins, le portrait passe à côté des icônes et du statut (deux colonnes centrées, largeur clamp(5rem, 13vh − 1rem, 7rem)) et la place est prise sur le padding haut, jamais sur les courants ou le bandeau.

Les autres pages s'ouvrent sur un en-tête : bande de 82rem au plus, padding haut égal à la barre plus 7rem (plus 4rem sous 480 px), bas 3rem, titre de page puis introduction 1.75rem plus bas. Le contenu suit dans une bande sans padding haut (1rem). Les listes de navigation sont des rangées pleine largeur entre filets : réseaux (icône, nom, identifiant, flèche), portes (nom, description, flèche ; 1fr / 1.2fr / auto). L'index des projets est une grille de cartes : les phares en deux colonnes, les autres en trois (écart 1.5rem, 4rem sous chaque groupe), chaque groupe précédé de son intitulé en brume ; deux colonnes sous 900 px, une sous 480 px. La stack groupe les technologies par catégorie : en-tête de catégorie (titre 200 à gauche, compteur en brume à droite, sans filet), puis un courant en grille auto-fill de colonnes de 13rem au moins ; deux colonnes sous 480 px. L'étude de cas : lien retour, en-tête, récit (fraction libre) à côté de sa fiche en marge (17rem, collante sous la barre, filet gauche), écart 3.5rem, figures, schéma éventuel (4rem plus bas, sous un filet), puis un pager précédent/suivant en deux colonnes sous filet. Le parcours est un registre en tableau, chiffres tabulaires, avec une ligne de lumière verticale à gauche. Le contact ouvre sur la phrase de clôture, le chapeau et la lampe CV, puis coordonnées et formulaire côte à côte (1.2fr / 1fr).

Rythme vertical : 1.5rem entre éléments d'une rangée, 2.5rem entre blocs, 3.5rem entre titre de bande et contenu, 7rem entre bandes. Une rangée respire de 1.6 à 1.8rem en haut et en bas.

Responsive : sous 1023 px, les liens de la barre passent dans un menu plein écran (hauteur de l'écran moins la barre, défilement propre, page dessous verrouillée), la fiche de projet remonte au-dessus du récit en grille auto-fit (10rem) avec un filet haut à la place du filet gauche, le contact s'empile. Sous 900 px, les rangées se replient en deux colonnes (texte empilé, flèche centrée à droite) et le pager s'empile. Sous 720 px, les courants passent à deux colonnes, le registre devient une liste, la prose d'étude de cas n'est plus justifiée. Sous 480 px, le corps passe à 1.0625rem, le bouton CV de la barre ne garde que son icône, l'invite « Bougez la souris » disparaît, la stack passe à deux colonnes, les cartes à une, le schéma d'étude de cas devient vertical, les icônes de réseau passent à 2.75rem.

## Elevation & Depth

Aucune ombre d'élévation. La profondeur vient de la lumière et de l'eau : le canvas en fond fixe (plancton plus gros et plus vif quand il est proche, z de 0,35 à 1), le voile sous la colonne de lecture, le dégradé de la barre, et un léger parallaxe (data-speed) qui décale le nom du héros, le portrait et les figures contre le défilement. La marée recouvre la page mais passe sous la barre du haut. Une carte de projet survolée monte de 4px sans ombre : c'est un déplacement, pas une élévation. Les seules ombres du système sont des émissions de lumière, et elles suivent la règle de la lumière émise.

### Shadow Vocabulary
- **Lueur de lampe** (cta-glow, nuit `0 0 22px rgba(102,246,255,.55), 0 0 64px rgba(31,184,255,.35)` ; aube `0 6px 18px rgba(0,81,155,.28)`): le bouton CV uniquement.
- **Lueur de titre** (title-glow, `0 0 18px rgba(102,246,255,.35)`, aucune à l'aube): texte survolé ou courant (lien de barre actif, nom de projet, technologie).
- **Pic d'allumage** (`0 0 24px lume, 0 0 60px wake`): sommet du keyframe « ignite », jamais à l'état stable.
- **Lisière de marée** (`0 0 24px wake, 0 0 60px wake` sur un filet lume de 2px): le bord de l'eau qui monte et redescend pendant un changement de page.
- **Halo de signature** (flou gaussien 2.4 fusionné au trait, filtre SVG): le sillage et le plancton de la signature de projet, rien d'autre.
- **Ligne de parcours** (`0 0 12px wake`): la portion remplie de la ligne de lumière du parcours.
- **Focus de champ** (`0 0 0 1px lume`, couleur du thème courant, sans halo): champ de formulaire au focus clavier.

### Named Rules
**The No-Lift Rule.** Rien ne se soulève par une ombre portée. Une lueur dit « actif », jamais « au-dessus ». La seule ombre décalée (aube, bouton CV) est la traduction de la lampe dans la lumière du jour.

## Shapes

Formes nettes, presque sans rayon. Les commandes (boutons, sélecteur de langue, champs), les cartes de projet et le portrait ont des coins à peine adoucis (6px) ; le cadre du portrait, décalé de 7px, en prend 10 ; les captures d'étude de cas 4px, l'anneau de focus 2px. Les étiquettes de technologie des cartes sont les seules pilules (999px, contour trace). Le cercle est réservé aux icônes de réseau (2rem sous le portrait, 3.5rem dans les rangées de réseaux), contour d'un pixel, et aux nœuds des courants (9px pour la stack, 11px pour le schéma), contour brume éteint puis disque lume une fois allumé. La structure ne se dessine qu'en filets d'un pixel couleur trace : au-dessus de chaque courant, entre les rangées, autour des cartes et sous leur image, ligne de registre et coordonnée, au-dessus du schéma et du pager, à gauche de la fiche. La seule courbe libre est le sillage, une onde SVG tracée sous chaque titre de projet (trait 1.5, extrémités rondes, non mis à l'échelle).

## Components

### Buttons
Doux, nets, et un seul qui brille.
- **Lampe (CV)** (button-lamp): fond écume, encre abysse, 6px, hauteur 3.25rem, icône de téléchargement Feather, lueur de lampe, magnétique. Survol : monte de 2px (240 ms). Héros de l'accueil et ouverture du contact.
- **Contour** (button-outline): transparent, bordure 1px sillage, texte écume ; survol : fond sillage, texte abysse. Sert au CV de la barre (2.25rem) et à l'envoi du formulaire (3rem). Désactivé : opacité 0.6, curseur « progress ».
- **Lien fantôme** (link-ghost): texte écume souligné d'un filet trace, flèche Feather ; survol : filet lume, l'écart entre texte et flèche s'ouvre (0.45 à 0.75rem). « Écrire un message » mène à la page Contact.
- **Lien retour**: brume, flèche à gauche ; survol : lume, l'écart s'ouvre (0.5 à 0.8rem).

### Inputs / Fields
- **Style:** bordure 1px trace, fond voile, 6px, Jost 400 1rem/1.5, étiquette au-dessus en brume. La zone de message ne se redimensionne pas (9rem minimum) et garde sa propre molette.
- **Hover:** bordure brume.
- **Focus:** contour natif retiré, bordure lume plus focus de champ (anneau 1px).
- **Error:** bordure corail, message corail ; succès en lume.

### Navigation
- Barre fixe 4rem : initiales en UI 500 (lien vers l'accueil, magnétique), cinq liens de page en brume ; survol ou page courante : écume avec lueur de titre. Sélecteur FR/EN segmenté (actif : fond trace), bouton nuit/aube en icône soleil/lune, CV en contour.
- Sous 1023 px, un bouton menu ouvre un panneau abysse plein écran sous la barre : accueil puis les pages, liens à 1.125rem séparés par des filets, page courante en lume. Échap ou un clic dehors le ferme, le focus revient au bouton, la page dessous ne défile pas.
- Le pied de page répète toute la navigation au-dessus d'un filet.

### Rangées (portes, réseaux)
Le motif de liste de navigation. Une rangée est un lien pleine largeur entre deux filets trace : nom en Row 200 écume, texte secondaire en brume, flèche diagonale Feather en brume à droite. Au survol, un filet lume balaie le bas de la rangée de gauche à droite (700 ms), le nom glisse de 0.75 à 1rem vers la droite et passe en lume (500 ms), la flèche monte de 4px en diagonale et s'allume. La rangée de réseau porte une grande icône ronde magnétique.

### Carte de projet
Sur /projets, à la demande du propriétaire, chaque projet est une carte, lien entier vers son étude de cas : filet trace d'un pixel, 6px, fond voile, sans ombre. En haut, une image 16:9 sous un filet : la première capture du projet (zoom 1.04 au survol, 900 ms), ou à défaut sa signature. Puis le corps (1.4rem 1.5rem 1.5rem, écart 0.45rem) : nom en Card 300 (200 et plus grand pour une carte phare), domaine en brume, preuve en lume, description en 0.9375rem coupée à trois lignes, jusqu'à quatre étiquettes en pilules, et « Lire l'étude de cas » avec flèche Feather poussé en bas de la carte. Au survol et au focus clavier : bordure lume, montée de 4px (500 ms), nom et lien en lume, l'écart entre texte et flèche s'ouvre (0.45 à 0.75rem), le sillage de la signature se redessine en lume (1400 ms).

### Signature de projet
L'image d'un projet sans capture : un carré d'eau en SVG tiré de son adresse (même slug, même image). Trois courants faibles en trace, jamais une grille ; un seul sillage dont la hauteur, la pente, la courbure et le sens varient par projet, en dégradé de la queue (sillage transparent) vers la tête (lume), sous un halo flou ; une tête d'écume rayonnante ; 42 grains de plancton denses près de la tête, épars vers la queue.

### Portrait
Le portrait du héros flotte sur l'eau : 4:5, filet trace, 6px, largeur clamp(6rem, 4.4rem + 4.4vw, 8rem), léger parallaxe. Un cadre d'un pixel, décalé de 7px, respire doucement au repos (opacité 0.6 à 1, décalage 6 à 8px, 5.5 s en aller-retour) en trace, et passe en lume quand le pointeur ou le focus atteint le portrait, ses icônes ou son statut. Icônes sociales puis statut dessous ; sur un écran bas, à côté (voir Layout).

### En-tête de page
Titre de page en 200 géant, mots qui montent du masque, puis une phrase d'introduction en brume 300 (48ch). Aucun surtitre, aucune numérotation : le titre suffit.

### Icônes sociales
Sous le portrait du héros, quatre boutons ronds de 2rem, contour 1px trace, icône de marque en brume, magnétiques ; au survol ou au focus, icône et contour en lume.

### Courant de stack
Chaque catégorie de la stack est une liste ordonnée tracée comme un courant : chaque technologie porte au-dessus d'elle un segment d'un pixel (trace, puis un dégradé sillage vers lume qui se trace de gauche à droite en 700 ms) et un nœud rond de 9px à gauche (contour brume sur abysse, puis disque lume). Quand la liste entre dans la vue, segments et nœuds s'allument en séquence : 110 ms d'écart par technologie, le nœud 250 ms après son segment. Nom en 300 1.35rem écume (1.15rem sous 480 px), description en Label brume, puis « N projets » en lume 0.8125rem quand des projets l'utilisent (un langage compte aussi les projets de ses frameworks). Au survol, le nom passe en lume.

### Schéma d'étude de cas
Optionnel, saisi dans l'admin (titre du schéma, une étape par ligne). Sous un filet, un titre en 200 puis des étapes numérotées 01 à n le long d'un courant : segment et nœud de 11px par étape, allumés en séquence (260 ms d'écart, nœud 300 ms après son segment, segment 800 ms), numéro en lume, texte 1.0625rem sur 22ch. Le dernier segment s'arrête à 2rem. Sous 480 px, le courant descend le long du bord gauche.

### Pager
Au pied d'une étude de cas, deux liens précédent / suivant sous un filet : étiquette en brume avec flèche, nom du projet en Row 200 qui passe en lume au survol. Le suivant est aligné à droite, puis à gauche une fois empilé.

### Courants (projets phares)
Le pied du héros : quatre liens côte à côte, chacun sous un filet trace. Nom en 300 1.3rem, domaine en brume, statut et preuve en lume. À l'arrivée, un filet lume se trace sur le filet de chacun (1400 ms, décalé de 160 ms par courant) puis retombe à 35 % ; au survol, le nom s'allume.

### Sillage de titre
Sous le titre d'étude de cas, 1.4rem plus bas, l'onde SVG se dessine (wake-draw, 1800 ms) quand l'en-tête arrive, en même temps que le titre s'allume.

### Ligne de parcours
Une ligne verticale d'un pixel à gauche du registre : trace au repos, remplie de haut en bas par le défilement d'un dégradé sillage vers lume avec sa lueur. L'emploi en cours est marqué « aujourd'hui » en lume 500.

### Bandeau bilingue
Bandeau bord à bord sous les courants, Label en brume, items séparés par un point médian couleur sillage, défilement linéaire de 60 s en boucle, en pause au survol.

### Icône de site
Le favicon reprend le monde en miniature : un carré abysse aux coins arrondis, un monogramme K en traits ronds écume, et un sillage bleu sillage terminé par une tête lumineuse (écume vers lume vers transparent). Rendus PNG et ICO du même dessin ; couleur de thème du manifeste : abysse.

### L'eau (canvas)
Fond fixe derrière toute la page. Plancton : 900 à 4200 points selon la surface, 82 % semés le long des lignes de courant, sprites radiaux pré-rendus en mélange additif (nuit). Sillage : vie 5200 ms ; une gerbe de plancton allumé s'écarte toujours d'au moins 10px du tracé (jusqu'à 34px en vieillissant) et laisse les 60 derniers pixels nus ; le cœur est un trait par bandes selon la distance à la tête (écume sur les 40 derniers pixels, lume jusqu'à 160, sillage pâle au-delà), tête vive ; les gestes séparés ne se relient jamais. Sillage fantôme : à 300 ms, après 10 s sans geste, et à chaque changement de page, traverse l'écran en 3200 ms, vie 9000 ms. Au-delà du héros, l'eau baisse jusqu'à 55 %. Onglet caché : boucle en pause. Mouvement réduit : une image fixe, sillage tracé.

### Mouvement
Une seule courbe pour tout ce qui arrive ou s'apaise : cubic-bezier(0.16, 1, 0.3, 1).
- **Marée** (changement de page) : la nappe monte du bas en 560 ms sur cubic-bezier(0.7, 0, 0.84, 0), la seule accélération du système, lisière de lumière en tête ; la page change derrière ; la nappe redescend en 720 ms sur la courbe du monde pendant que la nouvelle page remonte de 24px.
- **Mots qui montent** : un titre se découpe en mots qui montent d'un masque coupé seulement sous les jambages (accents et lueur restent libres), 900 ms, 55 ms d'écart entre mots, une fois à l'arrivée dans la vue.
- **Héros** : « rise-light » 1600 ms (part déjà lisible : opacité 0,85, 8px de montée, aucun flou) sur le nom, le rôle puis les actions à 0, 220 et 420 ms ; les mots du nom montent en plus de leur masque.
- **Allumage** : « ignite » 1800 ms, la lumière culmine à 35 % puis s'apaise (en-tête d'étude de cas).
- **Défilement doux** : seule la molette est amortie ; clavier, barre de défilement, ancres et toucher restent natifs ; la zone de message et le menu gardent leur propre molette.
- **Magnétisme** : les éléments marqués penchent vers le pointeur (force 0.12 à 0.4) et reviennent en 420 ms.
- **Courants qui s'allument** : stack et schéma s'allument une fois à l'entrée dans la vue, nœud après nœud (110 ms ou 260 ms d'écart).
- **Respiration du portrait** : 5.5 s en aller-retour, la seule boucle lente hors de l'eau et du bandeau.
- **États** : couleurs et lueurs 200 à 300 ms ; déplacements de rangée et de carte 500 ms ; balayage de filet 700 ms.
- **Curseur** : natif partout, jamais remplacé ni doublé d'un halo.
- **Mouvement réduit** : pas de marée, mots affichés d'emblée, courants allumés d'emblée, pas de respiration, de magnétisme, de parallaxe ni de défilement doux, transitions instantanées, eau figée.

## Do's and Don'ts

### Do:
- **Do** réserver la lumière (lume, wake, lueurs) à ce qui est actif, survolé ou en train d'arriver.
- **Do** garder le bouton CV comme seule lampe : fond écume, lueur de lampe, une fois par écran.
- **Do** marquer chaque nouveau bloc de lecture comme zone calme pour que le plancton s'efface derrière.
- **Do** structurer par filets d'un pixel couleur trace, jamais par des surfaces.
- **Do** animer avec cubic-bezier(0.16, 1, 0.3, 1) et la grammaire « s'allumer » : la lumière monte puis s'apaise.
- **Do** ouvrir chaque nouvelle page par un titre de page fin et une phrase en brume, puis lister en rangées à filets ; présenter les projets en cartes de verre d'eau (filet trace, voile, capture ou signature).
- **Do** tracer toute suite ordonnée (technologies, étapes) comme un courant dont les nœuds s'allument en séquence.
- **Do** livrer chaque nouvel écran en nuit et en aube, et une version figée pour « animations réduites ».

### Don't:
- **Don't** poser de surfaces opaques, de panneaux ou d'ombres portées d'élévation ; une carte reste un filet sur voile translucide.
- **Don't** remplacer le curseur natif ni lui ajouter un point, un anneau ou un halo.
- **Don't** donner une lueur ou un fond clair à un deuxième bouton : une seule lampe.
- **Don't** utiliser Jost à 600 ou plus, ni introduire une seconde famille.
- **Don't** laisser du texte au-dessus de l'eau vive sans zone calme ni voile.
- **Don't** afficher de jauges ou de pourcentages de compétences.
- **Don't** laisser une animation retarder l'accès au nom, au rôle, aux projets ou au CV.
- **Don't** amortir autre chose que la molette : clavier, barre de défilement et toucher restent natifs.
- **Don't** justifier une prose courte ou une phrase d'introduction : la justification est réservée à l'étude de cas.
