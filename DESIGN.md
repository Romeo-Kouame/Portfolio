---
name: Adjoussou Roméo Kouamé — Portfolio
description: Un dossier de spécification numéroté que l'on parcourt par son sommaire.
colors:
  paper: "#ffffff"
  ink: "#16181b"
  note: "#5c6067"
  rule: "#d9dbde"
  rule-strong: "#16181b"
  correction-blue: "#2347d6"
  correction-blue-deep: "#1a35a3"
  correction-blue-wash: "#e8edff"
  on-blue: "#ffffff"
  error-red: "#c8321f"
  paper-dark: "#121315"
  ink-dark: "#ecedee"
  note-dark: "#a3a7ad"
  rule-dark: "#2d3034"
  correction-blue-dark: "#93a8ff"
  correction-blue-deep-dark: "#b6c4ff"
  correction-blue-wash-dark: "#1d2647"
  on-blue-dark: "#0d1020"
  error-red-dark: "#ff8f80"
typography:
  display:
    fontFamily: "Source Serif 4, Georgia, Times New Roman, serif"
    fontSize: "clamp(2rem, 1.3rem + 2.6vw, 3.5rem)"
    fontWeight: 500
    lineHeight: 1.05
    letterSpacing: "-0.025em"
  headline:
    fontFamily: "Source Serif 4, Georgia, Times New Roman, serif"
    fontSize: "clamp(1.6rem, 1.2rem + 1.4vw, 2.1rem)"
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: "-0.01em"
  lede:
    fontFamily: "Source Serif 4, Georgia, Times New Roman, serif"
    fontSize: "1.3125rem"
    fontWeight: 400
    lineHeight: 1.55
  title:
    fontFamily: "Source Serif 4, Georgia, Times New Roman, serif"
    fontSize: "1.35rem"
    fontWeight: 400
    lineHeight: 1.3
  body:
    fontFamily: "Source Serif 4, Georgia, Times New Roman, serif"
    fontSize: "1.1875rem"
    fontWeight: 400
    lineHeight: 1.6
    fontFeature: "'kern', 'liga'"
  label:
    fontFamily: "Public Sans, Segoe UI, system-ui, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 600
    lineHeight: 1.45
    fontFeature: "'tnum'"
  caption:
    fontFamily: "Public Sans, Segoe UI, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.45
rounded:
  none: "0px"
spacing:
  step: "8px"
  gutter: "clamp(1rem, 4vw, 3rem)"
  bar: "3.5rem"
  sub: "2.25rem"
  section: "5.5rem"
  section-mobile: "4rem"
components:
  button-cv:
    backgroundColor: "{colors.correction-blue}"
    textColor: "{colors.on-blue}"
    typography: "{typography.label}"
    rounded: "{rounded.none}"
    padding: "0 1.4rem"
    height: "3rem"
  button-cv-hover:
    backgroundColor: "{colors.correction-blue-deep}"
  button-cv-bar:
    backgroundColor: "{colors.correction-blue}"
    textColor: "{colors.on-blue}"
    rounded: "{rounded.none}"
    padding: "0 1rem"
    height: "2.25rem"
  button-submit:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
    rounded: "{rounded.none}"
    padding: "0 1.4rem"
    height: "3rem"
  toggle-pressed:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
    rounded: "{rounded.none}"
    height: "2.25rem"
  toggle-idle:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.note}"
    rounded: "{rounded.none}"
    height: "2.25rem"
  input:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    padding: "0.7rem 0.8rem"
---

# Design System: Adjoussou Roméo Kouamé — Portfolio

## Overview

**Creative North Star: "Le dossier de spécification"**

Le site est un document technique bien tenu, pas une vitrine. Il se lit comme une spec : un bloc de contrôle (auteur, fonction, situation, date de mise à jour), un sommaire réglé, des sections numérotées §0 à §n, des tableaux de spécification à filets, des figures légendées « Figure n.m » et une Annexe A (le CV). La crédibilité vient de la tenue du document, de sa précision et de sa retenue, jamais de l'effet.

La densité est celle d'un document de travail : une colonne de lecture en serif à 68 caractères maximum, une colonne de marge qui tient l'index des sections, une barre de document fixe en haut. Tout est plat : papier blanc pur, encre presque noire, gris de note, filets fins. Un seul bleu, le bleu de correction, porte tout ce qui renvoie ailleurs (liens, numéros de section, action CV, repère de lecture). Le thème sombre est le même document inversé, pas un autre monde.

Le mouvement est minimal et fonctionnel : le repère bleu de l'index de marge glisse vers la section lue, le chevron du sélecteur de sections pivote, les couleurs changent en 160 ms. Rien n'entre en scène.

**Key Characteristics:**
- Sections numérotées « §n » en sans bleu tabulaire, renvoyées par le sommaire, l'index de marge et la barre mobile.
- Serif de lecture (Source Serif 4) pour le contenu, sans fonctionnelle (Public Sans) pour l'appareil du document : métadonnées, numéros, tableaux, légendes, contrôles.
- Filets à deux forces : filet d'encre (1px `rule-strong`) pour ouvrir un bloc, filet gris (1px `rule`) entre les lignes.
- Zéro arrondi, zéro ombre, zéro dégradé.
- Clair par défaut ; sombre = mêmes rôles, valeurs inversées.

## Colors

Une encre, un papier, un gris de marge et un seul bleu de correction ; la couleur signale un renvoi, jamais une décoration.

### Primary
- **Bleu de correction** (`correction-blue`): liens soulignés, numéros §n, bouton CV, repère actif de l'index de marge, statut « Livré », puce de l'expérience en cours, couleur du caret, du focus et des contrôles natifs (`accent-color`). Au survol, il fonce en **Bleu de correction profond** (`correction-blue-deep`). Le **Lavis bleu** (`correction-blue-wash`) ne sert qu'à la sélection de texte.

### Neutral
- **Papier** (`paper`): fond du document, de la barre, des champs. Blanc pur, sans teinte.
- **Encre** (`ink`): texte courant, titres, bouton d'envoi, état pressé de la bascule FR/EN, et filet fort (`rule-strong`, même valeur) sous la barre, sous chaque titre de section et en tête de chaque tableau.
- **Note de marge** (`note`): libellés de tableau (`th`), métadonnées, légendes, entrées inactives de l'index, dates du parcours, placeholders.
- **Filet** (`rule`): séparateurs entre lignes de tableau et de sommaire, bordure des champs et des figures.

### Tertiary
- **Rouge d'erreur** (`error-red`, sombre `error-red-dark`): uniquement l'état d'erreur du formulaire (bordure du champ invalide, message). Aucun autre usage.

### Thème sombre
Les mêmes rôles sous `[data-theme='dark']` : papier `paper-dark`, encre `ink-dark` (qui devient aussi le filet fort), note `note-dark`, filet `rule-dark`, bleu éclairci `correction-blue-dark` avec texte `on-blue-dark` sur le bouton CV. Le survol éclaircit au lieu de foncer (`correction-blue-deep-dark`).

### Named Rules
**The One Blue Rule.** Le bleu de correction est la seule couleur chromatique du document hors erreur. Il marque ce qui renvoie ailleurs ou ce qui est actif ; s'il ne renvoie à rien, il n'est pas bleu.

**The Same Document Rule.** Le thème sombre redéfinit les valeurs des mêmes jetons ; il n'ajoute aucune couleur, aucun effet, aucune surface.

## Typography

**Display Font:** Source Serif 4 (avec Georgia, Times New Roman), variable, auto-hébergée.
**Body Font:** Source Serif 4.
**Label/Mono Font:** Public Sans (avec Segoe UI, system-ui), variable, auto-hébergée ; chiffres tabulaires pour numéros et dates.

**Character:** Une serif de lecture sobre pour ce qui se lit, une sans administrative pour ce qui structure. Le contraste est celui d'un rapport technique : texte en serif, appareil du document en sans.

### Hierarchy
- **Display** (500, `display`, 1.05, -0.025em): le nom de l'auteur, une seule fois, dans le bloc de contrôle. 2rem fixe sous 640px.
- **Headline** (600, `headline`, 1.2): titres de section §n, avec filet d'encre dessous ; le numéro y est en Public Sans bleue à 0.62em.
- **Lede** (400, `lede`): résumé de la couverture (60ch) et chapeau de projet (1.25rem, 68ch).
- **Title** (400, `title`): nom de projet dans le sommaire, intitulé de poste dans le parcours (1.25rem).
- **Body** (400, 1.1875rem / 1.6, 1.0625rem sous 640px): prose à 68ch maximum, `text-wrap: pretty`.
- **Label** (600, 0.9375rem, Public Sans): numéros, sous-titres numérotés « n.m » (1rem), libellés de tableau, barre de document, boutons.
- **Caption** (400, 0.875rem, Public Sans, `note`): légendes de figure (« **Figure n.m**. … »), faits du sommaire, technologies, pied de document.

### Named Rules
**The Two Hands Rule.** La serif écrit le contenu, la sans tient le document. Un tableau, une métadonnée, un numéro ou un bouton est en Public Sans ; une phrase à lire est en Source Serif 4.

**The Numbered Reference Rule.** Tout titre de section porte son « §n » et tout sous-titre son « n.m ». Les numéros sont dérivés du contenu réel et servent de renvois ; ils ne sont jamais décoratifs ni inventés.

## Layout

Deux colonnes sur grand écran : index de marge (13.5rem) et colonne principale, écart `clamp(2rem, 5vw, 5rem)`, conteneur de 78rem centré avec la gouttière `gutter`. La barre de document (`bar`, 3.5rem) est collante en haut ; l'index de marge est collant juste en dessous. Les sections s'espacent de `section` (5.5rem, 4rem sous 640px) avec un `scroll-margin` égal à la barre plus 1rem ; les sous-parties de `sub` (2.25rem). La prose est plafonnée à 68ch.

Sous 1024px, l'index de marge disparaît : la barre affiche un sélecteur « §n Section » qui déplie la liste des sections et l'Annexe A ; le contact passe sur une colonne. Sous 640px, la référence du document quitte la barre (restent sélecteur, FR/EN, thème, CV), les tableaux de spécification deviennent des fiches empilées, le sommaire passe à deux colonnes (numéro, nom + faits), le bouton CV de la couverture remonte avant le sommaire.

**The Margin Index Rule.** La navigation du document vit dans la marge (ou dans la barre sur petit écran) et suit la section en cours de lecture ; chaque entrée y mène.

## Elevation & Depth

Aucune ombre. La profondeur est remplacée par des filets : un filet d'encre ouvre un bloc (barre, titre de section, tableau, sommaire, annexe), un filet gris sépare les lignes. Les éléments collants (barre, index) se détachent par leur fond papier opaque et leur filet, jamais par une ombre.

**The Ruled Page Rule.** Si un élément doit se distinguer, il reçoit un filet, pas une ombre, un fond teinté ou un arrondi.

## Shapes

Angles droits partout (`rounded.none`) : boutons, champs, photo, figures, bascule FR/EN, carrés de statut et puces du parcours. Les seules formes graphiques sont des carrés de 0.5 à 0.65rem au trait de 1.5px (plein quand l'état est atteint : « Livré », poste actuel) et des lignes de 1 à 2px. La photo de l'auteur est petite (6.5rem, 4.75rem sur mobile), au format 4:5, cerclée d'un filet d'encre.

## Components

### Buttons
Directs et documentaires : un rectangle plein, une icône de trait, un libellé en sans.
- **Shape:** angles droits (0px).
- **Primary (CV / Annexe A):** fond bleu de correction, texte `on-blue`, Public Sans 600, 3rem de haut et 0 1.4rem dans le contenu ; 2.25rem et 0 1rem dans la barre. Icône de téléchargement en trait. Survol : bleu profond en 160 ms.
- **Secondaire (envoyer le formulaire):** fond encre, texte papier, mêmes dimensions ; survol à 86 % d'opacité, désactivé à 60 % avec curseur `progress`.
- **Action tertiaire:** un lien souligné (« Écrire un message ») à côté du bouton, pas un second bouton.
- **Focus:** contour bleu de 2px décalé de 3px, partout.

### Toggles (FR/EN, thème)
- **Style:** groupe encadré d'un filet gris, boutons de 2.25rem de haut ; l'état pressé est en encre pleine sur papier, l'état inactif en gris de note ; survol vers l'encre. Le thème est un bouton icône (lune / soleil) en trait.

### Spec table
Composant central du monde : faits de projet, autres projets, formation, compétences, coordonnées.
- **Style:** Public Sans 0.9375rem, chiffres tabulaires, filet d'encre au-dessus de la première ligne (ou sous l'en-tête), filet gris entre les lignes, `th` de 11rem en gris de note 600.
- **Mobile:** chaque ligne devient une fiche empilée (libellé puis valeur), séparée par un filet gris.

### Inputs / Fields
- **Style:** fond papier, filet gris sur trois côtés et filet d'encre en bas, angles droits, Public Sans 1rem, 0.7rem 0.8rem ; libellé en sans 600 au-dessus, mention optionnelle en gris de note.
- **Focus:** contour bleu de 2px sans décalage et bordure bleue. Survol : bordure gris de note.
- **Error:** bordure et message en rouge d'erreur (rouge éclairci en sombre).

### Navigation
- **Barre de document:** collante, fond papier, filet d'encre dessous ; référence « Nom — Portfolio » en sans 600, outils à droite (FR/EN, thème, CV).
- **Index de marge:** liste « §n Titre » en sans 0.9375rem, filet gris vertical ; entrées inactives en gris de note, entrée active en encre avec numéro bleu et un repère bleu de 2px qui glisse sur le filet (420 ms, `cubic-bezier(0.16, 1, 0.3, 1)`). L'Annexe A ferme la liste en bleu.
- **Mobile:** sélecteur encadré « §n Section » avec chevron qui pivote ; la liste se déplie sous la barre, fermée par Échap ou clic extérieur.

### Sommaire (signature)
Tableau réglé ouvert par un filet d'encre et une tête « Sommaire des projets phares » en sans 600 ; chaque ligne : numéro §n bleu, nom de projet en serif `title`, faits en légende alignés à droite (preuve et statut livré en bleu). Survol : le nom passe en bleu souligné.

### Bloc de contrôle (signature)
Photo 4:5 encadrée, nom en display, puis une liste de définitions en sans (Fonction, Lieu, Situation, Contact, Mise à jour) avec libellés en gris de note. La date de mise à jour est réelle (dernière sauvegarde du contenu, sinon date de build).

### Parcours
Ligne verticale d'encre de 1px avec un carré par poste ; le poste actuel a le carré plein bleu et la mention « Maintenant » en bleu. Date en sans tabulaire gris à gauche (10.5rem), intitulé en serif `title`, organisation en gris.

### Figure
Image pleine largeur au filet gris, légende en sans `caption` commençant par « **Figure n.m** ». Une figure n'apparaît que si une vraie capture est fournie.

### Annexe
Bandeau entre deux filets d'encre : titre en serif 1.5rem, phrase en gris, bouton CV à droite.

## Do's and Don'ts

### Do:
- **Do** numéroter chaque section « §n » et chaque sous-partie « n.m », à partir du contenu réel, et les faire renvoyer depuis le sommaire et l'index.
- **Do** réserver le bleu de correction (`correction-blue`) aux liens, numéros, action CV, état actif et statut atteint.
- **Do** présenter les faits (domaine, statut, stack, liens, compétences, formation) dans un tableau de spécification à filets plutôt qu'en cartes ou en puces.
- **Do** écrire le contenu en Source Serif 4 et l'appareil du document (numéros, tableaux, légendes, contrôles) en Public Sans.
- **Do** séparer par des filets : encre (1px `rule-strong`) pour ouvrir, gris (1px `rule`) entre les lignes.
- **Do** légender toute image de projet « Figure n.m » et n'afficher que de vraies captures.
- **Do** garder le thème sombre comme le même document inversé, jeton par jeton.

### Don't:
- **Don't** utiliser d'ombre, d'arrondi ou de dégradé, nulle part.
- **Don't** introduire une seconde couleur d'accent ; le rouge n'existe que pour l'erreur de formulaire.
- **Don't** revenir au schéma « grande photo + accroche + grille de cartes projets » : la photo reste petite, dans le bloc de contrôle.
- **Don't** afficher de jauge ou de pourcentage de compétence ; les compétences sont une ligne de tableau.
- **Don't** afficher un statut de projet qui n'a pas été saisi.
