# Portfolio d'Adjoussou Roméo Kouamé

Site : <https://romeo-kouame.vercel.app>

Portfolio bilingue (français / anglais) : accueil, projets avec études de cas, stack, parcours, contact. Le contenu se modifie depuis le back-office `/admin`, sans toucher au code.

## Stack

- **Site public** : React 18, React Router 5, construit avec Vite.
- **API** : fonctions serverless Vercel dans `api/` (Node.js).
- **Données** : Postgres (Neon). Fichiers (images, CV) sur Vercel Blob.
- **E-mail** : formulaire de contact envoyé avec Nodemailer (Gmail).

## Développer

Node.js 20.19 ou plus récent.

```bash
npm install
npm run dev        # site sur http://localhost:5173
```

Le site seul utilise le contenu de secours de `src/data/`. Pour avoir l'API (admin, contenu en base, formulaire), lancez aussi `vercel dev` (port 3000) : Vite lui transmet les appels `/api`. Configuration de l'admin et variables d'environnement : voir [ADMIN_SETUP.md](ADMIN_SETUP.md).

```bash
npm run build      # build de production dans build/, puis une page HTML et une image de partage par projet (scripts/prerender.mjs)
npm run preview    # sert ce build en local
npm run seed       # copie le contenu de src/data/ dans la base
```

Mesure d'audience : Vercel Web Analytics (sans cookie), à activer dans le projet Vercel. Événements suivis : `cv_download`, `contact_sent`, `email_copied`, `case_study_cta`.

## Organisation

```text
api/                    fonctions Vercel (contenu, auth admin, upload, contact, visites)
api/_lib/               base de données, sessions, mot de passe, limites de débit
src/pages/Site/         pages publiques
src/pages/Admin/        back-office
src/components/Lagune/  composants, styles et animations du site public
src/data/               contenu de secours (quand la base est vide ou injoignable)
DESIGN.md, PRODUCT.md   direction visuelle et cadrage produit
```

## Crédit

Projet parti du template open source [developer-portfolio](https://github.com/PhantomScript/developer-portfolio), aujourd'hui entièrement réécrit.
