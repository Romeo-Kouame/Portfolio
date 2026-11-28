# Mise en route du back-office

## 1. Déployer sur Vercel (si pas déjà fait)
- Connecte ce dépôt GitHub à un projet Vercel (vercel.com → New Project).

## 2. Connecter une base de données
- Dashboard Vercel → ton projet → onglet **Storage** → **Create Database** → **Postgres** (propulsé par Neon).
- Une fois créée, clique **Connect** pour la lier à ton projet : Vercel ajoute automatiquement la variable `DATABASE_URL` (ou `POSTGRES_URL`).

## 3. Connecter le stockage de fichiers (photos, CV, icônes)
- Dashboard Vercel → **Storage** → **Create Database** → **Blob**.
- Connecte-le au projet : Vercel ajoute automatiquement `BLOB_READ_WRITE_TOKEN`.

## 4. Définir le mot de passe admin
- Dashboard Vercel → ton projet → **Settings** → **Environment Variables** :
  - `ADMIN_PASSWORD` = le mot de passe que tu veux utiliser pour te connecter à `/admin`
  - `SESSION_SECRET` (facultatif) = une chaîne aléatoire d'au moins 32 caractères (ex: `openssl rand -hex 32`). Sans elle, une clé aléatoire est créée une fois et gardée dans `admin_settings`.
- `ADMIN_PASSWORD` ne sert qu'au premier accès : ensuite, change le mot de passe depuis `/admin` → onglet **Mot de passe**. Le nouveau mot de passe est stocké haché (scrypt) dans la table `admin_settings` et remplace `ADMIN_PASSWORD`. Chaque changement déconnecte les autres sessions.
- Mot de passe oublié : supprime la ligne `admin_password_hash` de la table `admin_settings` (console Neon) pour revenir à `ADMIN_PASSWORD`.
- Connexion limitée à 5 essais par adresse et par quart d'heure ; formulaire de contact limité à 5 messages par adresse et par heure (table `rate_limits`).

## 5. Redéployer
- Après avoir ajouté les variables/intégrations, redéploie le projet (Vercel → Deployments → onglet "..." → Redeploy) pour qu'elles soient prises en compte.

## 6. Remplir la base avec le contenu actuel (une seule fois)
Le site fonctionne déjà sans ça (il utilise le contenu actuel du code tant que la base est vide), mais pour pouvoir tout éditer depuis `/admin` dès le départ :

```bash
npm install -g vercel        # si pas déjà installé
vercel link                  # relie ce dossier à ton projet Vercel
vercel env pull .env.local   # récupère les vraies valeurs (DATABASE_URL, etc.)
npm run seed                 # pousse le contenu actuel dans la base
```

## 7. Utiliser le back-office
- Va sur `https://ton-site.vercel.app/admin`
- Connecte-toi avec `ADMIN_PASSWORD`
- Chaque section affichée sur le site (En-tête, Coordonnées, Compétences, Expériences, Formations, Langues, Projets) a son propre formulaire : ajoute, modifie, supprime, réordonne, et upload des images/fichiers directement.
- Les changements sont visibles immédiatement sur le site public (rafraîchis la page).

## Tester en local (optionnel, plus avancé)
`npm run dev` seul ne fait tourner que la partie React : les routes `/api/*` (login, contenu, upload) n'existent pas dans ce mode, donc `/admin` ne pourra pas se connecter. Pour tester tout en local, lancez `vercel dev` (port 3000) à côté de `npm run dev` (Vite transmet `/api` à `vercel dev`), ou `vercel dev` seul :

```bash
vercel dev
```

(nécessite `vercel link` + `vercel env pull .env.local` au préalable, voir étape 6).
