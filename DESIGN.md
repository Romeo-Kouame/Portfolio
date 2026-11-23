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
  display:
    fontFamily: "Jost, Segoe UI, system-ui, sans-serif"
    fontSize: "clamp(2.6rem, 1.2rem + 6vw, 6rem)"
    fontWeight: 200
    lineHeight: 1
    letterSpacing: "-0.02em"
  headline:
    fontFamily: "Jost, Segoe UI, system-ui, sans-serif"
    fontSize: "clamp(2.2rem, 1.4rem + 3vw, 4rem)"
    fontWeight: 200
    lineHeight: 1.05
    letterSpacing: "-0.015em"
  title:
    fontFamily: "Jost, Segoe UI, system-ui, sans-serif"
    fontSize: "clamp(1.8rem, 1.2rem + 2vw, 3rem)"
    fontWeight: 300
    lineHeight: 1.12
    letterSpacing: "-0.01em"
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
  current-item:
    textColor: "{colors.foam}"
    padding: "1.1rem 0 1.4rem"
---

# Design System: Adjoussou Roméo Kouamé — Portfolio

## Overview

**Creative North Star: "La lagune phosphorescente"**

Le site est une eau de nuit. Toute la page repose sur un champ de plancton peint sur un canvas fixe : des milliers de points émissifs, semés le long des lignes d'un courant, dérivent en filaments avec de l'eau noire entre eux. Le pointeur ou le doigt y laisse un sillage, un ruban de lumière à tête vive qui s'éteint en quelques secondes ; à l'arrivée, puis après un silence, un sillage fantôme traverse l'eau pour qu'un écran tactile ou une capture montre toujours le mécanisme. Le texte flotte au-dessus dans des zones calmes où le plancton s'efface.

La lumière n'est jamais décorative : elle est émise par ce qui est actif. Le sillage, l'élément survolé, le titre qui arrive (« s'allumer ») et le bouton CV, seule lampe permanente de l'écran. Tout le reste est fait de lettres fines couleur écume, de gris de brume et de filets d'un pixel en trace fantôme. Aucune carte pleine, aucune ombre d'élévation, aucune image d'ambiance : l'atmosphère est entièrement produite en code.

Le monde a deux temps. La nuit est l'identité et le défaut ; l'aube en est la variante claire, où les lueurs deviennent une encre bleue et le plancton une poussière grise plus rare. Le mouvement est ambitieux mais jamais bloquant : l'information (nom, rôle, projets, CV) est lisible dès la première image, et « animations réduites » fige l'eau en une seule image fixe avec le sillage déjà tracé.

**Key Characteristics:**
- Fond d'eau animé plein écran, plancton émissif sur courants, sillage au pointeur.
- Une seule lampe permanente : le bouton CV.
- Lettres fines (Jost 200 à 300) en titrage, 400 en texte, 500 pour l'interface.
- Filets d'un pixel, aucune surface pleine ni ombre d'élévation.
- Grammaire de mouvement unique : la lumière monte puis s'apaise, sur une seule courbe.
- Nuit par défaut, aube en variante claire symétrique.

## Colors

Une nuit presque noire tirée vers le bleu, deux cyans électriques réservés à la lumière émise, une écume pâle pour lire.

### Primary
- **Cyan luminescent** (lume): la lumière active. Nom de projet survolé, preuve livrée (« Livré · 138 tests »), intertitres de détail, liens de projet, filet du courant qui se trace, contour de focus, cœur du plancton excité.
- **Sillage électrique** (wake): la lumière en mouvement. Trait SVG sous chaque titre de projet, bordure des boutons contour, fond de leur survol, séparateurs du bandeau, départ du dégradé de la ligne de parcours, plancton au repos sur le canvas.

### Neutral
- **Abysse** (abyss): le fond, l'eau, la barre du haut (en dégradé vers la transparence) et l'encre du bouton CV.
- **Écume** (foam): texte principal, titres, et fond plein du bouton CV, la seule surface claire de la nuit.
- **Brume** (mist): texte secondaire, étiquettes, dates, domaine, liens de navigation au repos.
- **Trace fantôme** (trace): tous les filets d'un pixel, bordures de champs, état actif du sélecteur de langue, barre de défilement.
- **Voile** (veil): le voile translucide posé sous la colonne de lecture des sections et sous les champs, pour que l'eau reste visible sur les bords.
- **Corail d'erreur** (error): bordure de champ invalide et message d'échec du formulaire, rien d'autre.

### Aube (variante claire)
Les mêmes rôles, inversés : abysse devient un ciel pâle (dawn-abyss), écume devient une encre marine (dawn-foam), sillage et lumière deviennent deux bleus d'encre (dawn-wake, dawn-lume), la brume s'assombrit (dawn-mist) pour garder le contraste AA. Le plancton passe en gris bleuté, densité 0,45, sans mélange additif.

### Named Rules
**The Emitted Light Rule.** La couleur lumineuse (lume, wake, et toute lueur) n'apparaît que sur ce qui est actif, en mouvement ou survolé. Un élément au repos est écume, brume ou trace.

**The One Lamp Rule.** Le bouton CV est le seul élément à fond écume plein et le seul à briller en permanence (cta-glow). Aucune autre surface ne reçoit un fond clair ni une lueur au repos.

**The Calm Water Rule.** Tout bloc de lecture porte une zone calme : le plancton qui passe derrière tombe à 12 % d'opacité (5 % s'il est excité), le sillage à 4 %, sur une marge de 24 px. Les sections ajoutent un voile horizontal (transparent, voile à 12 %, voile à 88 %, transparent). Aucun texte ne se pose sur l'eau vive.

## Typography

**Display Font:** Jost variable 100–900, auto-hébergée (avec Segoe UI, system-ui)
**Body Font:** Jost (même famille)

**Character:** Une seule géométrique, utilisée comme de la lumière : très fine et grande pour les titres, qui semblent tracés au néon éteint, plus pleine pour le texte courant. Toute la hiérarchie se fait par la graisse et la taille, jamais par une seconde famille.

### Hierarchy
- **Display** (200, clamp 2.6–6rem, 1): le nom dans le héros et la phrase de clôture du contact (largeur 14ch). Équilibré (text-wrap: balance).
- **Headline** (200, clamp 2.2–4rem, 1.05): titres de section (Projets, Parcours, Compétences). Ils « s'allument » à l'arrivée.
- **Title** (300, clamp 1.8–3rem, 1.12): titre d'étude de cas, 24ch au plus, suivi de son sillage SVG.
- **Lede** (300, 1.3rem, 1.55): chapeau d'étude de cas, 62ch. Passe à 400 et 1.0625rem sous 480 px.
- **Body** (400, 1.125rem, 1.65): texte courant ; paragraphes de détail à 1.0625rem, 66ch.
- **UI** (500, 0.9375rem): nom dans la barre, boutons, intertitres de détail (1rem, couleur lume).
- **Label** (400, 0.875rem): dates, termes de fiche, légendes, bandeau défilant, couleur brume.

### Named Rules
**The Thin Light Rule.** Quatre graisses seulement : 200 pour l'affichage, 300 pour les titres et chapeaux, 400 pour lire, 500 pour agir. Jamais de 600 ou plus.

**The Justified Prose Rule.** La prose longue (chapeau, détails, chapeau de contact, descriptions de projets) est justifiée avec césure automatique pilotée par la langue du document (hyphenate-limit-chars 7 3 3).

## Layout

Le héros occupe un écran plein (100svh) en trois rangs : la zone calme centrée (60rem au plus) avec photo et statut, nom, rôle, actions ; puis les quatre courants (projets phares) en grille de quatre colonnes au pied ; puis le bandeau bilingue qui court bord à bord. La barre du haut est fixe, haute de 4rem, en dégradé de l'abysse vers la transparence.

Sous le héros, chaque section est une bande de 82rem au plus, padding haut de 7rem, gouttière fluide (clamp(1rem, 4vw, 3.5rem)), décalage d'ancre égal à la barre. Une étude de cas met le récit (fraction libre) à côté de sa fiche en marge (17rem, collante sous la barre, filet gauche), écart 3.5rem. Le parcours est un registre en tableau, chiffres tabulaires, avec une ligne de lumière verticale à gauche. Les compétences sont des lignes à deux colonnes (14rem pour la catégorie). Le contact met coordonnées et formulaire côte à côte (1.2fr / 1fr).

Rythme vertical : 1.5rem entre éléments d'une rangée, 2.5rem entre blocs, 3.5rem entre titre de section et contenu, 7rem entre sections.

Responsive : sous 1023 px, les liens de la barre passent dans un menu déroulant, la fiche de projet remonte au-dessus du récit en grille auto-fit (10rem), le contact s'empile. Sous 720 px, les courants passent à deux colonnes, les autres projets et compétences s'empilent, le registre devient une liste. Sous 480 px, le corps passe à 1.0625rem, le bouton CV de la barre ne garde que son icône, l'invite « Bougez la souris » disparaît.

## Elevation & Depth

Aucune ombre d'élévation. La profondeur vient de la lumière et de l'eau : le canvas en fond fixe (plancton plus gros et plus vif quand il est proche, z de 0,35 à 1), le voile sous la colonne de lecture, le dégradé de la barre. Les seules ombres du système sont des émissions de lumière, et elles suivent la règle de la lumière émise.

### Shadow Vocabulary
- **Lueur de lampe** (cta-glow, nuit `0 0 22px rgba(102,246,255,.55), 0 0 64px rgba(31,184,255,.35)` ; aube `0 6px 18px rgba(0,81,155,.28)`): le bouton CV uniquement.
- **Lueur de titre** (title-glow, `0 0 18px rgba(102,246,255,.35)`, aucune à l'aube): texte survolé ou courant (lien de navigation, nom de projet, compétence).
- **Pic d'allumage** (`0 0 24px lume, 0 0 60px wake`): sommet du keyframe « ignite », jamais à l'état stable.
- **Ligne de parcours** (`0 0 12px wake`): la portion remplie de la ligne de lumière du parcours.
- **Focus de champ** (`0 0 0 1px lume`, couleur du thème courant, sans halo): champ de formulaire au focus clavier.

### Named Rules
**The No-Lift Rule.** Rien ne se soulève par une ombre portée. Une lueur dit « actif », jamais « au-dessus ». La seule ombre décalée (aube, bouton CV) est la traduction de la lampe dans la lumière du jour.

## Shapes

Formes nettes, presque sans rayon. Les commandes (boutons, sélecteur de langue, icônes, champs) ont des coins à peine adoucis (6px), la photo et les captures 4px, l'anneau de focus 2px. La structure ne se dessine qu'en filets d'un pixel couleur trace : au-dessus de chaque courant, entre les projets, sous chaque ligne de registre, de compétence et de coordonnée, à gauche de la fiche. La seule courbe libre est le sillage, une onde SVG tracée sous chaque titre de projet (trait 1.5, extrémités rondes, non mis à l'échelle).

## Components

### Buttons
Doux, nets, et un seul qui brille.
- **Lampe (CV)** (button-lamp): fond écume, encre abysse, 6px, hauteur 3.25rem, icône de téléchargement Feather, lueur de lampe. Survol : monte de 2px (240 ms).
- **Contour** (button-outline): transparent, bordure 1px sillage, texte écume ; survol : fond sillage, texte abysse. Sert au CV de la barre (2.25rem) et à l'envoi du formulaire (3rem). Désactivé : opacité 0.6, curseur « progress ».
- **Lien fantôme** (link-ghost): texte écume souligné d'un filet trace, flèche Feather ; survol : filet lume, l'écart entre texte et flèche s'ouvre (0.45 à 0.75rem). C'est l'action secondaire « Écrire un message ».

### Inputs / Fields
- **Style:** bordure 1px trace, fond voile, 6px, Jost 400 1rem/1.5, étiquette au-dessus en brume.
- **Hover:** bordure brume.
- **Focus:** contour natif retiré, bordure lume plus focus de champ (anneau 1px et halo 18px).
- **Error:** bordure corail, message corail ; succès en lume.

### Navigation
- Barre fixe 4rem : nom en UI 500, liens en brume (survol ou section active : écume avec lueur de titre), sélecteur FR/EN segmenté (actif : fond trace), bouton nuit/aube en icône soleil/lune, CV en contour. Sous 1023 px, un bouton menu ouvre un panneau plein largeur, liens à 1.125rem séparés par des filets, lien actif en lume.

### Courants (projets phares)
Le pied du héros : quatre liens côte à côte, chacun sous un filet trace. Nom en 300 1.3rem, domaine en brume, statut et preuve en lume. À l'arrivée, un filet lume se trace sur le filet de chacun (1400 ms, décalé de 160 ms par courant) puis retombe à 35 % ; au survol, le nom s'allume.

### Sillage de titre
Sous chaque titre d'étude de cas, l'onde SVG se dessine (wake-draw, 1800 ms) quand l'en-tête entre dans la vue, en même temps que le titre s'allume.

### Ligne de parcours
Une ligne verticale d'un pixel à gauche du registre : trace au repos, remplie de haut en bas par le défilement d'un dégradé sillage vers lume avec sa lueur. L'emploi en cours est marqué « aujourd'hui » en lume 500.

### Bandeau bilingue
Bandeau bord à bord sous les courants, Label en brume, items séparés par un point médian couleur sillage, défilement linéaire de 60 s en boucle, en pause au survol.

### L'eau (canvas)
Fond fixe derrière toute la page. Plancton : 600 à 2600 points selon la surface, 82 % semés le long des lignes de courant, sprites radiaux pré-rendus en mélange additif (nuit). Sillage : vie 5200 ms, ruban en deux passes (halo large puis cœur fin), tête vive ; les gestes séparés ne se relient jamais. Sillage fantôme : à 300 ms puis après 10 s sans geste, traverse l'écran en 3200 ms, vie 9000 ms. Au-delà du héros, l'eau baisse jusqu'à 55 %. Onglet caché : boucle en pause. Mouvement réduit : une image fixe, sillage tracé.

### Mouvement
Une seule courbe pour tout : cubic-bezier(0.16, 1, 0.3, 1). Héros : « rise-light » 1600 ms (part déjà lisible : opacité 0,85, 8px de montée, aucun flou), nom, rôle puis actions à 0, 220 et 420 ms. Titres : « ignite » 1800 ms, la lumière culmine à 35 % puis s'apaise. Transitions d'état : 200 à 240 ms. Mouvement réduit : toutes les animations coupées, transitions instantanées.

## Do's and Don'ts

### Do:
- **Do** réserver la lumière (lume, wake, lueurs) à ce qui est actif, survolé ou en train d'arriver.
- **Do** garder le bouton CV comme seule lampe : fond écume, lueur de lampe, une fois par écran.
- **Do** marquer chaque nouveau bloc de lecture comme zone calme pour que le plancton s'efface derrière.
- **Do** structurer par filets d'un pixel couleur trace, jamais par des surfaces.
- **Do** animer avec cubic-bezier(0.16, 1, 0.3, 1) et la grammaire « s'allumer » : la lumière monte puis s'apaise.
- **Do** livrer chaque nouvel écran en nuit et en aube, et une version figée pour « animations réduites ».

### Don't:
- **Don't** poser de cartes pleines, de panneaux ou d'ombres portées d'élévation.
- **Don't** donner une lueur ou un fond clair à un deuxième bouton : une seule lampe.
- **Don't** utiliser Jost à 600 ou plus, ni introduire une seconde famille.
- **Don't** laisser du texte au-dessus de l'eau vive sans zone calme ni voile.
- **Don't** afficher de jauges ou de pourcentages de compétences.
- **Don't** laisser une animation retarder l'accès au nom, au rôle, aux projets ou au CV.
