# Portfolio d'Adjoussou Roméo Kouamé

Site : <https://romeo-kouame.vercel.app>

Portfolio bilingue (français à la racine, anglais sous `/en`) : accueil, projets et études de cas, parcours, à propos, contact, CV imprimable, accessibilité. Le contenu se modifie depuis le back-office `/admin`, sans toucher au code.

## Ce que dit chaque projet

Chaque étude de cas suit le même ordre, pour qu'un recruteur trouve les réponses au même endroit d'un projet à l'autre :

1. **Nom du projet** (et secteur, rôle tenu) ;
2. **Le problème** rencontré ;
3. **La solution** construite ;
4. **La stack, et pourquoi** : une ligne par technologie, au format `Technologie | raison du choix` ;
5. **Durée de réalisation** ;
6. **Lien de visionnage** : démo en ligne, vidéo, code.

**Ma démarche** suit le problème : cinq étapes, les mêmes partout (`Comprendre | …`, `Cadrer`, `Construire`, `Vérifier`, `Livrer`). La première décision est mise en avant comme **décision clé**.

Facultatif, pour aller plus loin : l'avant et l'après, ce que je croyais au départ, les dates, les traces du travail, contraintes, décisions (`Ceci plutôt que cela | pourquoi`), architecture, difficultés, résultat, **ce que je ferais autrement**, un extrait de code, et la raison pour laquelle le code n'est pas public. Quand les textes sont longs, la page affiche d'elle-même un « En bref » tiré de leurs premières phrases.

Une fiche peut s'écrire dans le projet lui-même (`FICHE-PROJET.md`, à partir de [ce modèle](public/files/modele-fiche-projet.md)), puis s'importer dans `/admin`.

Le back-office numérote ces champs dans cet ordre et affiche, pour chaque projet, ce qui manque encore (`4/11`), avec un aperçu du dossier (téléphone) et de la vignette de galerie pendant la saisie. L'accueil de `/admin` montre aussi les projets les plus ouverts.

## La galerie des projets

`/projets` s'ouvre sur une galerie : une vignette par projet (la première capture d'écran, sinon le modèle de briques du projet). Au survol, au focus clavier ou d'un toucher sur « + », la vignette affiche l'essentiel : ce que fait le projet, pour qui, le problème (grandes vignettes), la durée, les technologies, et les liens « Lire l'étude de cas » et « Voir le projet ». Sur téléphone, les projets sont des dossiers fermés, rangés par domaine, qu'on ouvre un par un ; sur l'accueil, les trois premiers s'empilent au défilement sur tous les écrans (`FolderStack`), et le dernier dossier mène à tous les projets. Une vue « Liste » reste disponible, avec un tri par sélection ou par date. Les filtres (technologie, secteur) vivent dans l'adresse : `/projets?tech=django` se partage tel quel.

## Stack

- **Next.js 16** (App Router, TypeScript strict), React 19.
- **Rendu** : pages pré-rendues (ISR). Le contenu est lu en base côté serveur et mis en cache ; chaque publication dans `/admin` invalide ce cache (`revalidateTag`). Les brouillons se prévisualisent avec le Draft Mode de Next.js.
- **Dessins** : des briques isométriques en SVG, calculées depuis une géométrie partagée (`src/components/brick/geometry.ts`) par la page comme par l'image de partage. Le HTML contient le dessin fini ; la charge React ne transporte que les briques qui le composent.
- **Animations** : en CSS seulement, sur `transform` et `opacity`, avec un nombre de répétitions fini : la pièce qui descend sur son emplacement, les étapes qui se posent au défilement (`animation-timeline: view()`). Tout se coupe avec `prefers-reduced-motion`, le bouton en haut de page ou celui du pied de page.
- **Données** : Postgres (Neon), historique des 30 dernières versions de chaque section. Fichiers (images, CV) sur Vercel Blob.
- **Validation** : chaque section est vérifiée par un schéma zod avant d'être enregistrée.
- **E-mail** : Resend ou Gmail (Nodemailer), accusé de réception au visiteur, anti-robot Cloudflare Turnstile facultatif. Chaque message est d'abord enregistré en base : il reste lisible dans `/admin` même si l'e-mail ne part pas.
- **Sécurité** : session signée, mot de passe haché (scrypt), double authentification TOTP facultative, limites de débit (adresses IP jamais gardées en clair), journal des connexions et publications, déconnexion de tous les appareils, contrôle du contenu réel des fichiers envoyés, en-têtes CSP, HSTS, COOP.
- **Mesure** : Vercel Web Analytics et Speed Insights (sans cookie), erreurs remontées vers Sentry si `SENTRY_DSN` est défini.

## Architecture

```mermaid
flowchart LR
  V[Visiteur] -->|/ , /en| P[proxy.ts<br/>réécrit vers /fr]
  P --> PAGES[Pages pré-rendues<br/>src/app/[lang]]
  PAGES -->|unstable_cache, tag content| C[(Cache)]
  C --> DB[(Neon Postgres<br/>content_sections<br/>content_history)]
  A[Admin /admin] -->|PUT /api/content/:section<br/>zod| DB
  A -->|brouillon + Draft Mode| PAGES
  A -->|upload| BLOB[(Vercel Blob)]
  V -->|formulaire| CONTACT[/api/contact/]
  CONTACT --> TS[Turnstile]
  CONTACT -->|contact_messages| DB
  CONTACT --> MAIL[Resend ou Gmail]
  GH[GitHub Actions] -->|sauvegarde hebdo| DB
```

## Adresses utiles

| Adresse                     | Contenu                                                        |
| --------------------------- | -------------------------------------------------------------- |
| `/methode`                  | ma façon de travailler, étape par étape                        |
| `/cv.pdf` (et `?lang=en`)   | toujours le dernier CV : à mettre dans un e-mail ou un QR code |
| `/contact.vcf`              | fiche contact à enregistrer dans un téléphone                  |
| `/accessibilite`            | ce qui est fait, vérifié, et les limites connues               |
| `/llms.txt`                 | résumé du site pour les assistants IA                          |
| `/.well-known/security.txt` | où signaler une faille                                         |

## Développer

Node.js 22.18 ou plus récent.

```bash
npm install
npm run dev            # http://localhost:3000 (site, API et admin)
npm run check          # types, lint et tests unitaires
npm run build          # build de production
npm run start          # sert ce build
npm run test:e2e       # parcours, accessibilité (axe), petits écrans — après un build
npm run test:visual    # comparaison de captures (références : test:visual:update)
npm run analyze        # poids des bundles
```

Sur une machine avec peu de mémoire libre, `NODE_OPTIONS=--max-old-space-size=1536 npm run build` évite que la construction s'arrête.

Les tests du serveur tournent sur une base Postgres en mémoire (PGlite) et ceux de l'admin sur une API simulée : aucun ne touche la vraie base.

Sans `DATABASE_URL`, le site affiche le contenu par défaut de `src/data/defaults.ts`. Variables d'environnement et mise en route de l'admin : voir [ADMIN_SETUP.md](ADMIN_SETUP.md) et [.env.example](.env.example).

### Scripts de maintenance

| Commande                             | Effet                                                                                                                                                       |
| ------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm run seed`                       | copie le contenu par défaut dans la base (sections absentes seulement)                                                                                      |
| `npm run migrate -- --dry-run`       | montre ce que la migration changerait (projets retirés, champs ajoutés, technologies normalisées)                                                           |
| `npm run migrate`                    | applique la migration ; l'ancienne version reste dans l'historique                                                                                          |
| `npm run links`                      | ouvre chaque lien externe du site en ligne et liste ceux en panne                                                                                           |
| `npm run backup`                     | écrit tout le contenu dans `backups/content-<date>.json` (sans les messages reçus, qui sont personnels)                                                     |
| `npm run restore -- backups/… --yes` | remet une sauvegarde en base                                                                                                                                |
| `npm run totp:setup`                 | crée le secret de la double authentification                                                                                                                |
| `npm run cv:pdf`                     | imprime `/cv` et `/en/cv` en PDF dans `public/files` (site lancé, `BASE_URL` sinon `http://localhost:3000`) ; garde un PDF existant, sauf avec `-- --force` |

## Automatisations

| Où                  | Quand                       | Quoi                                                                                                                                    |
| ------------------- | --------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| `.husky/pre-commit` | à chaque commit             | Prettier et ESLint sur les fichiers modifiés                                                                                            |
| `ci.yml`            | push sur main, pull request | recherche de secrets, format, lint, types, tests unitaires, build, tests de bout en bout et d'accessibilité (Chromium, Firefox, WebKit) |
| `captures.yml`      | à la main                   | photographie chaque page, images gardées 30 jours                                                                                       |
| `links.yml`         | le 2 du mois                | ouvre une issue si un lien externe ne répond plus                                                                                       |
| `lighthouse.yml`    | pull request, chaque lundi  | performance, accessibilité, SEO sur mobile                                                                                              |
| `backup.yml`        | chaque dimanche             | sauvegarde du contenu, gardée 90 jours (secret `DATABASE_URL`)                                                                          |
| `migrate.yml`       | à la main                   | migration du contenu, essai à blanc par défaut                                                                                          |
| `reminders.yml`     | le 1er du mois              | issue d'entretien à cocher ; revue complète en janvier et juillet                                                                       |
| `dependabot.yml`    | chaque semaine              | mises à jour des dépendances, groupées                                                                                                  |

## Organisation

```text
src/app/[lang]/         pages publiques (fr, en) : accueil, projets, fiche projet, parcours, à propos, outils, contact, cv, accessibilite
src/app/api/            API : contenu, historique, aperçu, authentification, fichiers, contact, messages, journal, liens
src/app/admin/          back-office (client)
src/app/og/             images de partage générées
src/components/         composants du site (briques, en-tête, sections, formulaire…)
src/components/brick/   géométrie et rendu des dessins de briques, scènes de chaque page
src/lib/                contenu, langues, textes de l'interface, formats, SEO
src/server/             base, sessions, TOTP, schémas, limites de débit, e-mail
src/data/               contenu par défaut
src/admin/              composants du back-office
src/proxy.ts            sert le français à la racine (réécriture vers /fr)
scripts/                seed, migration, sauvegarde, restauration, CV PDF
tests/                  unitaires (Vitest), bout en bout et visuels (Playwright)
docs/                   bio courte, signature d'e-mail, protocole de test recruteurs
```

## Design : la notice de montage

Le site se lit comme un livret d'instructions de construction : chaque page montre des pièces posées étape par étape.

- **Champs de couleur** : chaque section est une feuille (`data-field="sky|paper|yellow|blue"`, plus `data-studs` pour la trame de tenons) qui fixe ses propres couleurs de texte, de lien et de focus.
- **Pièces** : chaque technologie est une pièce colorée selon son domaine (back-end bleu, front-end jaune, base de données blanche, design rouge) ; l'inventaire de l'accueil compte les projets qui l'utilisent.
- **Thèmes** : sombre par défaut sur tous les appareils ; le thème clair et le mode automatique sont des choix mémorisés. Contraste renforcé (`prefers-contrast`) et thèmes de contraste Windows (`forced-colors`) pris en charge.
- **Typographie** : Archivo variable (graisse et largeur) pour tout le site public ; Mona Sans pour l'admin seulement.

Le détail est décrit dans [DESIGN.md](DESIGN.md) ; le cadrage produit dans [PRODUCT.md](PRODUCT.md).
