# Portfolio d'Adjoussou Roméo Kouamé

Site : <https://romeo-kouame.vercel.app>

Portfolio bilingue (français à la racine, anglais sous `/en`) : accueil, projets et études de cas, parcours, à propos, contact, CV imprimable. Le contenu se modifie depuis le back-office `/admin`, sans toucher au code.

## Ce que dit chaque projet

Chaque étude de cas suit le même ordre, pour qu'un recruteur trouve les réponses au même endroit d'un projet à l'autre :

1. **Nom du projet** (et secteur, rôle tenu) ;
2. **Le problème** rencontré ;
3. **La solution** construite ;
4. **La stack, et pourquoi** : une ligne par technologie, au format `Technologie | raison du choix` ;
5. **Durée de réalisation** ;
6. **Lien de visionnage** : démo en ligne, vidéo, code.

Le back-office numérote ces champs dans cet ordre et affiche, pour chaque projet, ce qui manque encore (`4/7`), avec un aperçu de la vignette de galerie pendant la saisie.

## La galerie des projets

`/projets` s'ouvre sur une galerie : une vignette par projet (la première capture d'écran, sinon une couverture typographique dans la couleur du secteur). Au survol, au focus clavier ou d'un toucher sur « + », la vignette affiche l'essentiel : ce que fait le projet, pour qui, le problème (grandes vignettes), la durée, les technologies, et les liens « Lire l'étude de cas » et « Voir le projet ». Les vues « Reçus » et « Liste » restent disponibles, avec un tri par sélection ou par date.

## Stack

- **Next.js 16** (App Router, TypeScript strict), React 19.
- **Rendu** : pages pré-rendues (ISR). Le contenu est lu en base côté serveur et mis en cache ; chaque publication dans `/admin` invalide ce cache (`revalidateTag`). Les brouillons se prévisualisent avec le Draft Mode de Next.js.
- **Animations** : CSS (titres lettre à lettre, texte qui s'allume au défilement, impression des reçus, tampons à l'encre, mosaïque des projets, transition entre pages) et `motion` pour la section méthode. Tout se coupe avec `prefers-reduced-motion` ou le bouton « Animations » du pied de page.
- **Données** : Postgres (Neon), historique des 30 dernières versions de chaque section. Fichiers (images, CV) sur Vercel Blob.
- **Validation** : chaque section est vérifiée par un schéma zod avant d'être enregistrée.
- **E-mail** : Resend ou Gmail (Nodemailer), accusé de réception au visiteur, anti-robot Cloudflare Turnstile facultatif.
- **Sécurité** : session signée, mot de passe haché (scrypt), double authentification TOTP facultative, limites de débit, en-têtes CSP, HSTS, COOP.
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
  CONTACT --> MAIL[Resend ou Gmail]
  GH[GitHub Actions] -->|sauvegarde hebdo| DB
```

## Développer

Node.js 22.18 ou plus récent.

```bash
npm install
npm run dev            # http://localhost:3000 (site, API et admin)
npm run check          # format, lint, types et tests unitaires
npm run build          # build de production
npm run start          # sert ce build
npm run test:e2e       # parcours, accessibilité (axe), petits écrans — après un build
npm run test:visual    # comparaison de captures (références : test:visual:update)
npm run analyze        # poids des bundles
```

Sans `DATABASE_URL`, le site affiche le contenu par défaut de `src/data/defaults.ts`. Variables d'environnement et mise en route de l'admin : voir [ADMIN_SETUP.md](ADMIN_SETUP.md) et [.env.example](.env.example).

### Scripts de maintenance

| Commande                             | Effet                                                                                                                                                       |
| ------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm run seed`                       | copie le contenu par défaut dans la base (sections absentes seulement)                                                                                      |
| `npm run migrate -- --dry-run`       | montre ce que la migration changerait (projets retirés, champs ajoutés, technologies normalisées)                                                           |
| `npm run migrate`                    | applique la migration ; l'ancienne version reste dans l'historique                                                                                          |
| `npm run backup`                     | écrit tout le contenu dans `backups/content-<date>.json`                                                                                                    |
| `npm run restore -- backups/… --yes` | remet une sauvegarde en base                                                                                                                                |
| `npm run totp:setup`                 | crée le secret de la double authentification                                                                                                                |
| `npm run cv:pdf`                     | imprime `/cv` et `/en/cv` en PDF dans `public/files` (site lancé, `BASE_URL` sinon `http://localhost:3000`) ; garde un PDF existant, sauf avec `-- --force` |

## Automatisations

| Où                  | Quand                      | Quoi                                                                                  |
| ------------------- | -------------------------- | ------------------------------------------------------------------------------------- |
| `.husky/pre-commit` | à chaque commit            | Prettier et ESLint sur les fichiers modifiés                                          |
| `ci.yml`            | push, pull request         | format, lint, types, tests unitaires, build, tests de bout en bout et d'accessibilité |
| `lighthouse.yml`    | pull request, chaque lundi | performance, accessibilité, SEO sur mobile                                            |
| `backup.yml`        | chaque dimanche            | sauvegarde du contenu, gardée 90 jours (secret `DATABASE_URL`)                        |
| `migrate.yml`       | à la main                  | migration du contenu, essai à blanc par défaut                                        |
| `reminders.yml`     | le 1er du mois             | issue d'entretien à cocher ; revue complète en janvier et juillet                     |
| `dependabot.yml`    | chaque semaine             | mises à jour des dépendances, groupées                                                |

## Organisation

```text
src/app/[lang]/         pages publiques (fr, en) : accueil, projets, fiche projet, parcours, à propos, outils, contact, cv
src/app/api/            API : contenu, historique, aperçu, authentification, upload, contact, journal d'erreurs
src/app/admin/          back-office (client)
src/app/og/             images de partage générées
src/components/         composants du site (reçus, en-tête, sections, animations, formulaire…)
src/lib/                contenu, langues, textes de l'interface, formats, SEO
src/server/             base, sessions, TOTP, schémas, limites de débit, e-mail
src/data/               contenu par défaut
src/admin/              composants du back-office
src/proxy.ts            sert le français à la racine (réécriture vers /fr)
scripts/                seed, migration, sauvegarde, restauration, CV PDF
tests/                  unitaires (Vitest), bout en bout et visuels (Playwright)
docs/                   bio courte, signature d'e-mail, protocole de test recruteurs
```

Le design (« le guichet » : fond vert kiosque, reçus en papier thermique, tampon violet) est décrit dans [DESIGN.md](DESIGN.md) ; le cadrage produit dans [PRODUCT.md](PRODUCT.md).
