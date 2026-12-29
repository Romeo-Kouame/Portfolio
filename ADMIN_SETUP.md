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
- `ADMIN_PASSWORD` ne sert qu'au premier accès : ensuite, change le mot de passe depuis `/admin` → onglet **Sécurité**. Le nouveau mot de passe est stocké haché (scrypt) dans la table `admin_settings` et remplace `ADMIN_PASSWORD`. Chaque changement déconnecte les autres sessions.
- Mot de passe oublié : supprime la ligne `admin_password_hash` de la table `admin_settings` (console Neon) pour revenir à `ADMIN_PASSWORD`.
- Connexion limitée à 5 essais par adresse et par quart d'heure ; 60 essais par quart d'heure toutes adresses confondues ; formulaire de contact limité à 5 messages par adresse et par heure (table `rate_limits`).
- Onglet **Sécurité** : journal des connexions et des publications, et bouton **Déconnecter tous les appareils** (ordinateur perdu, doute sur un mot de passe). Chaque connexion est aussi signalée par e-mail si l'envoi est configuré.

### Formulaire de contact

- `GMAIL_USER` (adresse Gmail d'envoi) et `GMAIL_APP_PASSWORD` (mot de passe d'application Google, pas le mot de passe du compte).
- `CONTACT_EMAIL` (facultatif) : adresse qui reçoit les messages, par défaut `GMAIL_USER`.
- `NEXT_PUBLIC_SITE_URL` : adresse publique du site, utilisée pour les liens absolus, le sitemap et l'image de partage.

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
- Les changements apparaissent sur le site public dès la visite suivante (voir plus bas).

## Tester en local

```bash
vercel link                  # relie ce dossier au projet Vercel
vercel env pull .env.local   # récupère DATABASE_URL, BLOB_READ_WRITE_TOKEN, etc.
npm run dev                  # site, API et admin sur http://localhost:3000
```

En local (HTTP), le cookie de session n'a pas l'attribut `Secure`, pour que la connexion à `/admin` fonctionne ; en production il l'a toujours.

## Après un enregistrement dans l'admin

Les pages publiques sont pré-rendues et mises en cache. Chaque enregistrement invalide ce cache : la visite suivante reconstruit la page avec le contenu à jour (la toute première visite peut encore voir l'ancienne version quelques secondes).

## Remplir un projet

Chaque projet suit le même modèle, numéroté dans le formulaire :

1. **Nom du projet**, secteur et rôle ;
2. **Le problème** rencontré ;
3. **La solution** ;
4. **Stack et pourquoi** : une ligne par technologie, `Django | API typée et admin fournis` ;
5. **Durée de réalisation** (ex. « 3 jours ») ;
6. **Lien de visionnage** : démo, vidéo, code.

**Le problème en une phrase** (90 signes au plus) est la phrase de la carte sur téléphone. **Ma démarche** s'écrit en cinq lignes, `Comprendre | ce que j'ai vraiment fait`, puis Cadrer, Construire, Vérifier, Livrer. La première ligne de **Décisions** devient la « décision clé » de la page.

Deux champs nourrissent la galerie de `/projets` : **Ce que ça fait** (une phrase simple, affichée en premier) et **Pour qui**. La première capture d'écran sert d'image de vignette ; sans capture, une couverture typographique s'affiche. Pendant la saisie, un aperçu du dossier et de la vignette s'affiche en haut du formulaire.

La liste des projets indique ce qui manque (`4/11`), les textes sans version anglaise et les images sans description. **Dupliquer** part d'un projet existant. **Vérifier les liens** ouvre chaque lien une fois. Les images sont réduites et converties en WebP avant l'envoi. Cocher **Archiver** retire un projet des listes principales sans le supprimer : il reste dans « Archives » en bas de `/projets`.

### Importer une fiche projet

La fiche s'écrit dans le projet lui-même, pendant qu'on le construit : elle garde ce que ni le code ni GitHub ne disent (démarche, contraintes, décisions, recul).

1. Copier [public/files/modele-fiche-projet.md](public/files/modele-fiche-projet.md) à la racine du projet sous le nom `FICHE-PROJET.md` (ou **Télécharger le modèle**, au-dessus de la liste des projets), puis la remplir.
2. **Importer des fiches** l'ouvre dans le formulaire, **non publiée** : les champs remplis portent « à vérifier », et ce qui reste à compléter est listé.
3. Si un projet porte déjà ce nom, il est mis à jour : ce que dit la fiche remplace l'ancien texte ; les captures et l'ordre ne bougent pas.
4. Plusieurs fiches choisies d'un coup sont lues ensemble : un résumé dit ce qui change pour chacune, puis **Publier les fiches** les met toutes en ligne.

Une ligne qui contient `[À compléter]` n'est jamais importée. Le fichier est lu dans le navigateur : rien ne part chez un tiers.

### Préparer un projet à partir de liens

**Préparer à partir de liens** (sous la liste des projets) demande le ou les liens GitHub, le lien du site ou de l'application, et un contexte facultatif (« projet pour un client », « en binôme »…). Le serveur lit les dépôts (README, documents, dépendances, fichiers, commits) et la page du site, puis Gemini rédige la fiche en français et en anglais. Les dates et les liens sont lus, pas écrits par Gemini. L'image de partage du site devient la première capture, si elle est assez grande.

La fiche s'ouvre comme une nouvelle entrée, **non publiée**. Chaque champ rempli porte la mention « à vérifier » jusqu'à ce qu'il soit modifié, et un encadré liste ce qui n'a pas été trouvé. Rien n'est en ligne avant **Ajouter et publier**.

Il faut deux variables dans Vercel (Production) : `GITHUB_TOKEN`, un jeton GitHub « fine-grained » en lecture seule (Contents : Read-only, tous les dépôts), et `GEMINI_API_KEY`, une clé de Google AI Studio. Avec l'offre gratuite de Gemini, Google peut se servir de ce qui lui est envoyé pour améliorer ses produits : seuls des extraits partent (README, documents, dépendances, liste des fichiers, titres des commits, texte du site), jamais le code entier ni les fichiers de secrets. Trente fiches au plus par jour.

## Brouillon, aperçu et historique

- **Prévisualiser** enregistre un brouillon et ouvre la page concernée dans un nouvel onglet, avec un bandeau « Aperçu ». Le public ne voit rien tant que vous n'avez pas cliqué **Publier**.
- Chaque publication garde la version précédente : les 30 dernières sont listées sous chaque section, avec un bouton **Comparer** qui montre ce qui changerait, puis **Remettre en ligne**.
- **Sur téléphone** ouvre le même aperçu dans une fenêtre à la taille d'un mobile.
- Un travail non publié est gardé dans votre navigateur et proposé au retour sur la section.
- Si la même section a été publiée depuis un autre onglet entre-temps, la publication est refusée plutôt que d'écraser l'autre version.
- **Télécharger une sauvegarde** (en haut de page) donne tout le contenu et son historique dans un fichier JSON, que `npm run restore` sait relire.

## Messages et fichiers

- **Messages** : tout ce qui arrive par le formulaire, même quand l'e-mail n'est pas parti. Supprimer un message est définitif. Les sauvegardes automatiques ne les contiennent pas.
- **Fichiers** : les images et PDF envoyés, avec ceux qui ne servent plus. Un fichier utilisé, même par une ancienne version, ne peut pas être supprimé.
- Les compteurs en haut de page comptent au plus une visite et un téléchargement du CV par adresse et par demi-journée.

## Double authentification (recommandée)

```bash
npm run totp:setup
```

Le script affiche un secret et un lien `otpauth://` à ouvrir ou scanner dans une application d'authentification (Google Authenticator, Aegis, 1Password…). Ajoutez ensuite `ADMIN_TOTP_SECRET` dans Vercel puis redéployez : la connexion demandera le code à 6 chiffres.

## Formulaire de contact : options

- **Resend** (meilleure délivrabilité) : `RESEND_API_KEY` et `RESEND_FROM` (adresse d'un domaine vérifié). Prioritaire sur Gmail.
- **Accusé de réception** : envoyé au visiteur par défaut, sans recopier son message. `CONTACT_AUTOREPLY=off` pour le couper.
- **Anti-robot** : créez un widget Cloudflare Turnstile, puis `NEXT_PUBLIC_TURNSTILE_SITE_KEY` et `TURNSTILE_SECRET_KEY`.

## Mettre la base à jour après cette refonte

Les projets ERP / CRM et ELEPHANT Santé ont été retirés, et les projets ont de nouveaux champs. Si la base a été remplie avant :

```bash
npm run backup                 # par précaution
npm run migrate -- --dry-run   # voir ce qui va changer
npm run migrate
```

Ou depuis GitHub : **Actions › Migration du contenu › Run workflow** (ajoutez d'abord le secret `DATABASE_URL` dans **Settings › Secrets and variables › Actions** ; le même secret active la sauvegarde hebdomadaire).

## Erreurs et référencement

- `SENTRY_DSN` : les erreurs du serveur et du navigateur sont envoyées à Sentry ; sinon elles vont dans les journaux Vercel.
- `GOOGLE_SITE_VERIFICATION` et `BING_SITE_VERIFICATION` : codes donnés par Search Console et Bing Webmaster Tools ; envoyez-y ensuite `/sitemap.xml`.
