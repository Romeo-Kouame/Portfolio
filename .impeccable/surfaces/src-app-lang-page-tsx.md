---
version: 1
slug: "src-app-lang-page-tsx"
primary_target: "src/app/[lang]/page.tsx"
related_targets: ["src/app/[lang]/projets/page.tsx","src/app/[lang]/projets/[slug]/page.tsx","src/app/[lang]/parcours/page.tsx","src/app/[lang]/contact/page.tsx","src/app/[lang]/cv/page.tsx"]
---

# Site portfolio public, Next.js (/, /projets, /projets/[slug], /parcours, /contact, /cv ; /en/...)

Mode: Persuade. Visiteur : recruteur / CTO arrivé depuis LinkedIn ou un CV, 30 à 60 s, ordinateur ou mobile. Action principale : télécharger le CV. Secondaires : lire l'étude de cas Polo ESATIC, puis écrire (formulaire /api/contact).

Contenu : lu côté serveur dans la base (sections éditables dans /admin), secours dans src/data. Statuts, preuves, captures et témoignages affichés seulement quand saisis ; rien d'inventé.

Décision du 08/12/2026 (propriétaire) : refonte complète, « design venant de toi », Next.js, animations marquantes, construction directe sans validation intermédiaire. Remplace le monde « mur d'affiches suisses ».

## Direction contract

THESIS: Le portfolio est un guichet de mobile money abidjanais : chaque projet est un reçu de transaction imprimé, daté, référencé et tamponné selon son vrai statut, et la méthode « du besoin au logiciel en production » se lit comme une transaction qui passe d'étape en étape. Il refuse le portfolio sombre à effets et le héros centré plus rangée de cartes égales.

OWN-WORLD: Fond vert kiosque saturé (#0F6B4C, profond #0A4A35) qui couvre chaque page bord à bord ; reçus en papier thermique blanc froid (#F6F7F4) aux bords dentelés, imprimés à l'encre thermique (#1C1A27) ; tampon violet (#5B35D5) en capitales encadrées, posé seulement sur un statut saisi ; vert-jaune vif (#D8F36A) pour l'action principale. Bricolage Grotesque large et grasse pour la voix, Geist Mono uniquement pour les données du reçu (références, dates, montants de preuve). Filets pointillés de reçu, aucune ombre floue décorative, aucun dégradé.

STORY: Le visiteur lit qui est Roméo et ce qu'il apporte, voit un reçu s'imprimer avec la preuve chiffrée de Polo ESATIC et son tampon LIVRÉ, suit la transaction de la méthode en quatre étapes, parcourt les autres reçus, puis télécharge le CV ou écrit.

FIRST VIEWPORT: Barre du guichet en haut (nom, menu à touches 1-2-3, langue, heure d'Abidjan). À gauche sur le vert : statut de disponibilité, accroche géante en Bricolage, rôle, boutons « Télécharger le CV » (vert-jaune) et « Écrire un message ». À droite : une fente d'imprimante d'où sort le reçu Polo ESATIC, lignes imprimées une à une, chiffres, puis tampon LIVRÉ ; lien vers l'étude de cas en pied de reçu.

FORM: Reçu de transaction mobile money (guichet de kiosque), candidat 5 de la liste ordonnée. Relevés nommés : discipline d'adressage numérique de la télétexte (touches 1-3 pour naviguer), couleur unique poussée bord à bord du programme monochrome, heure locale de la ville endormie, traçabilité motif → instruction du jacquard (chaque reçu porte une référence reliée à sa page). seed:ccc33bd57206dc6c

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
