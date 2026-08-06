# Prompt Claude Code — Portfolio Wilfried Kouamé

Colle ce document tel quel dans Claude Code. Idéalement, garde-le aussi comme `docs/BRIEF.md` dans le repo pour t'y référer pendant tout le build.

---

## 0. Checklist avant de démarrer

- [ ] Compte Sanity.io + projet vide créé → récupérer `projectId` et `dataset`
- [ ] Compte Resend.com créé → récupérer une clé API
- [ ] Confirmer mon vrai username GitHub (placeholder actuel : `RomeoKouame`)
- [ ] Photo de profil + CV en PDF prêts à uploader dans Sanity une fois le Studio en place
- [ ] Nom de domaine à définir (sinon on démarre sur le sous-domaine Vercel par défaut)
- [ ] **Contenu détaillé des projets manquant** (voir section 7) : je n'ai fourni que le nom + tag + description courte pour AUKAZ, ERP/CRM et ELEPHANT Santé. Les champs `problem`, `solution`, `myRole`, `features`, `challenges`, `learnings`, `futureImprovements` du schéma `project` (section 6) doivent être remplis avec du vrai contenu avant de seed Sanity — ne pas inventer ces détails, me les demander ou laisser des placeholders explicites `[À COMPLÉTER]`.

---

## 1. Contexte et rôle

Tu construis mon portfolio personnel et professionnel. Ce n'est pas un site vitrine générique : il doit établir ma crédibilité en quelques secondes auprès de recruteurs, managers techniques, clients et partenaires business. Chaque décision technique doit servir cet objectif — **calme, sobre, confiant, jamais tape-à-l'œil**.

**Qui je suis** : Kouamé Adjoussou Wilfried Roméo, développeur Full-Stack basé à Abidjan (Côte d'Ivoire), Master 2 Big Data & Intelligence Artificielle à l'ESATIC, actuellement Développeur Web & Mobile chez SAID. Je ne veux pas être perçu comme "un développeur de plus" mais comme quelqu'un qui comprend un problème métier, conçoit l'architecture, développe la solution et l'accompagne dans le temps.

**Positionnement** : Full-Stack Developer / Software Product Designer / futur AI Engineer. Je ne code pas pour montrer une techno — je construis des produits qui répondent à un vrai besoin. Programmer est un moyen, pas une fin.

**Ton éditorial** (à appliquer partout, y compris dans tout texte que tu génères toi-même — meta descriptions, micro-copy UI, messages d'erreur) : professionnel, confiant, calme, authentique, humain. Jamais arrogant, jamais exagéré, aucun buzzword creux. Toujours parler business d'abord (pourquoi le produit existe, à qui il sert), la technique vient en second. Ne jamais inventer de statistiques, d'utilisateurs ou de résultats.

**Inspiration design** : Apple, Vercel, Stripe, Linear, Raycast. Pas de template générique, pas de barres de compétences en pourcentage, pas de couleurs criardes, pas d'animations gratuites.

---

## 2. Stack technique imposée

| Couche | Choix | Pourquoi |
|---|---|---|
| Framework | **Astro** (îlots React pour l'interactif) | SSG natif → excellent SEO et perf, hydratation sélective |
| UI interactive | React + TypeScript strict | Composants animés (hero, formulaire, cartes projets) |
| Styles | Tailwind CSS + variables CSS custom | Cohérence avec le design system ci-dessous |
| Animations | Framer Motion | Discrètes uniquement — apparition au scroll, hover, transitions |
| Contenu | **Sanity.io** (headless CMS) | Back-office visuel pour éditer projets/expériences/compétences/photo/CV sans toucher au code — exigence ferme, pas un confort |
| Formulaire de contact | Vercel Function (`src/pages/api/contact.ts`) + **Resend** | Envoi d'email réel, `mailto:` explicitement écarté (peu fiable, incohérent avec le positionnement premium) |
| Icônes | Lucide React uniquement | Ne pas mélanger de librairies d'icônes |
| Formulaires | React Hook Form + Zod | Validation robuste et typée |
| Déploiement | Vercel | CI/CD automatique sur push, preview par branche |
| Analytics | Vercel Analytics | Léger, respectueux de la vie privée |

Ne pas dévier de cette stack sans le signaler explicitement.

---

## 3. Architecture et flux de données

```
Sanity Studio (back-office, /studio)
        ↓ publication de contenu
Sanity Content API
        ↓ webhook déclenche un rebuild
Build Astro sur Vercel (SSG)
        ↓
Site statique déployé
        ↓ visiteur remplit le formulaire
Fonction serverless Vercel (/api/contact)
        ↓ appelle l'API
Resend → ma boîte mail
```

Deux flux indépendants : le contenu (Sanity → build) ne se déclenche qu'à la publication ; le contact est instantané à chaque soumission.

---

## 4. Structure de dossiers cible

```
portfolio/
├── src/
│   ├── components/
│   │   ├── layout/        Nav, Footer
│   │   ├── sections/      Hero, About, Skills, Experience, Projects, Stats, Contact
│   │   ├── ui/             Button, Pill, Card, SectionHead
│   │   └── ContactForm.tsx
│   ├── layouts/Layout.astro   structure commune, <head>, meta SEO, JSON-LD
│   ├── pages/
│   │   ├── index.astro
│   │   ├── projets/[slug].astro   page détail par projet
│   │   └── api/contact.ts
│   ├── lib/sanity.ts        client Sanity + requêtes GROQ typées
│   ├── styles/tokens.css    variables CSS (design system)
│   └── types/content.ts     types TS alignés sur les schémas Sanity
├── studio/
│   ├── schemas/{profile,experience,skillGroup,project}.ts
│   └── sanity.config.ts
├── public/{favicon.ico, robots.txt, og-image.png}
└── astro.config.mjs
```

Le Studio Sanity se déploie sous `/studio` du même projet Vercel.

---

## 5. Design system — à respecter strictement

### Couleurs (noir/blanc/gris, accent bleu unique, jamais en fond plein)

```css
--ink: #0A0A0C;         /* fond principal */
--graphite: #111214;    /* surfaces légèrement plus claires */
--panel: #17181B;       /* cartes, pills */
--paper: #FAFAF8;       /* texte principal sur fond sombre */
--steel: #8A8D93;       /* texte secondaire */
--steel-dim: #5C5F65;   /* texte tertiaire, labels mono */
--hair: #232428;        /* bordures fines */
--hair-strong: #33343A; /* bordures au hover */
--signal: #3B62FF;      /* accent — CTA, liens, highlights uniquement */
--signal-dim: #1C2B66;  /* fond hover sur éléments accentués */
```

### Typographie

- **Titres** : Space Grotesk (600, 700)
- **Corps** : IBM Plex Sans (400, 500)
- **Labels/eyebrows/tags/dates** : IBM Plex Mono — signature "développeur" (ex. `// à propos`)

### Élément signature

Motif "blueprint" (schéma en lignes fines bleues façon plan d'architecture) en arrière-plan du hero et sur les visuels de cartes projets. Ne jamais remplacer par des screenshots génériques ou icônes stock.

### Règles strictes

- Pas de barres/pourcentages de compétences
- Pas de dégradés, ombres lourdes, effets glow/neon
- Animations discrètes uniquement (fade + léger translate au scroll, hover subtils) — jamais de rebond exagéré ni de décoratif sans fonction
- Mode sombre obligatoire (design ci-dessus = défaut) ; mode clair cohérent si toggle ajouté
- Responsive complet, navigation mobile en menu simple

**Une maquette homepage a déjà été validée** (`maquette-homepage.html`, fournie dans le repo/contexte) — c'est la référence visuelle exacte pour le hero, les cartes projets, les pills de compétences et la timeline d'expérience. S'y conformer précisément plutôt que réinterpréter le design system.

---

## 6. Schémas Sanity

```ts
// studio/schemas/profile.ts — document singleton
{
  name: 'profile', title: 'Profil', type: 'document',
  fields: [
    { name: 'fullName', type: 'string' },
    { name: 'displayName', type: 'string' },
    { name: 'role', type: 'string' },
    { name: 'photo', type: 'image', options: { hotspot: true } },
    { name: 'cv', type: 'file' },
    { name: 'bio', type: 'array', of: [{ type: 'block' }] },
    { name: 'location', type: 'string' },
    { name: 'availability', type: 'string' },
    { name: 'email', type: 'string' },
    { name: 'linkedinUrl', type: 'url' },
    { name: 'githubUrl', type: 'url' },
  ]
}

// studio/schemas/experience.ts
{
  name: 'experience', title: 'Expérience', type: 'document',
  fields: [
    { name: 'role', type: 'string' },
    { name: 'organization', type: 'string' },
    { name: 'startDate', type: 'date' },
    { name: 'endDate', type: 'date' },       // vide = poste actuel
    { name: 'description', type: 'text' },
    { name: 'technologies', type: 'array', of: [{ type: 'string' }] },
    { name: 'order', type: 'number' },
  ]
}

// studio/schemas/skillGroup.ts
{
  name: 'skillGroup', title: 'Groupe de compétences', type: 'document',
  fields: [
    { name: 'category', type: 'string' },     // ex. "Backend", "Frontend"
    { name: 'skills', type: 'array', of: [{ type: 'string' }] },
    { name: 'order', type: 'number' },
  ]
}

// studio/schemas/project.ts
{
  name: 'project', title: 'Projet', type: 'document',
  fields: [
    { name: 'name', type: 'string' },
    { name: 'slug', type: 'slug', options: { source: 'name' } },
    { name: 'tag', type: 'string' },           // ex. "marketplace — automobile"
    { name: 'shortDescription', type: 'text' },
    { name: 'problem', type: 'text' },
    { name: 'solution', type: 'text' },
    { name: 'myRole', type: 'string' },
    { name: 'features', type: 'array', of: [{ type: 'string' }] },
    { name: 'techStack', type: 'object', fields: [
        { name: 'backend', type: 'array', of: [{ type: 'string' }] },
        { name: 'frontend', type: 'array', of: [{ type: 'string' }] },
        { name: 'database', type: 'array', of: [{ type: 'string' }] },
        { name: 'tools', type: 'array', of: [{ type: 'string' }] },
      ]},
    { name: 'challenges', type: 'text' },
    { name: 'learnings', type: 'text' },
    { name: 'futureImprovements', type: 'text' },
    { name: 'screenshots', type: 'array', of: [{ type: 'image' }] },
    { name: 'liveUrl', type: 'url' },
    { name: 'githubUrl', type: 'url' },
    { name: 'status', type: 'string', options: { list: ['Completed','In Progress','Prototype','MVP','Concept'] } },
    { name: 'category', type: 'array', of: [{ type: 'string' }] },
    { name: 'featured', type: 'boolean' },
    { name: 'order', type: 'number' },
  ]
}
```

Sur la home : projets `featured === true` → grandes cartes (3 max) ; le reste → liste compacte "Autres projets", trié par `order`.

---

## 7. Contenu réel à intégrer (ne pas inventer — utiliser tel quel comme seed Sanity)

### Identité
- Nom complet : Kouamé Adjoussou Wilfried Roméo — Nom affiché : Wilfried Kouamé
- Rôle : Développeur Full-Stack — Architecte logiciel
- Formation : Master 2 Big Data & Intelligence Artificielle — ESATIC
- Basé à : Abidjan, Côte d'Ivoire
- Langues : Français (professionnel), Anglais (intermédiaire)
- Domaines : SaaS, ERP/CRM, FinTech, HealthTech, EdTech
- LinkedIn : https://www.linkedin.com/in/adjoussou-wilfried-roméo-kouame-629854249
- GitHub : à confirmer (placeholder `RomeoKouame`)

### Positionnement (hero + à propos)
- Accroche : *"Je conçois des produits numériques faits pour tenir la charge du réel."*
- Sous-texte : *"Master 2 Big Data & Intelligence Artificielle à l'ESATIC. Je transforme un besoin métier en architecture, puis en code déployé — pour des plateformes SaaS, des systèmes distribués et des produits IA pensés pour durer."*

### Expériences (ordre antéchronologique)
1. **Développeur Web & Mobile** — SAID — depuis le 19 juillet 2026 (6 mois)
2. **Développeur** — KW Legal et Technologie — juin 2025 à septembre 2025
3. **Développeur** — Mandigo — septembre 2022 à janvier 2023
4. **Stagiaire en développement** — Hôpital Général de Katiola (EPHR)

### Compétences
- Backend : Laravel, PHP, Django, Node.js
- Frontend : React, Tailwind CSS, Vite
- Bases de données : MySQL, PostgreSQL, SQL Server
- Outils & langages : Python, JavaScript, Git, Docker

### Projets phares (featured = true)
1. **AUKAZ** — tag "marketplace — automobile" — Plateforme de petites annonces automobiles pour vendre, acheter, comparer et estimer un véhicule.
2. **ERP / CRM Multi-tenant** — tag "saas — multi-tenant" — Plateforme de gestion d'entreprise (clients, ventes, RH, finance, stock) pensée pour héberger plusieurs entreprises.
3. **ELEPHANT Santé** — tag "healthtech" — Prise de rendez-vous, recherche de médecins, téléconsultation et rappels SMS pour l'accès aux soins.

> ⚠️ Pour chacun de ces trois projets, les champs `problem`, `solution`, `myRole`, `features`, `challenges`, `learnings`, `futureImprovements` ne sont pas encore rédigés — voir checklist section 0.

### Autres projets
- **EDU-CI** — plateforme d'apprentissage, micro-learning, préparation BEPC/BAC
- **CINEDROME** — plateforme de streaming adaptée au contexte africain
- **SIRAWAY** — gestion électronique des documents et des courriers (GED/GEC)

### Statistiques (factuelles uniquement)
4+ expériences professionnelles · 6 projets en conception ou développement · 10+ technologies maîtrisées · M2 Big Data & Intelligence Artificielle

---

## 8. Formulaire de contact

- Champs : nom, email, message (Zod : nom requis, email valide, message ≥ 10 caractères)
- Anti-spam : honeypot field caché (pas de reCAPTCHA)
- `src/pages/api/contact.ts` : reçoit le POST, appelle Resend avec `RESEND_API_KEY` (env var), envoie vers `CONTACT_EMAIL` (env var)
- Messages succès/erreur clairs, accessibles (`aria-live`)
- Ne jamais exposer la clé API côté client

---

## 9. SEO, accessibilité, performance

- Meta complètes par page, Open Graph, Twitter Card
- JSON-LD `schema.org/Person` sur la home
- `sitemap.xml` + `robots.txt` (natif Astro)
- Navigation clavier complète, focus visible, `aria-label`, hiérarchie de titres correcte, contraste WCAG AA
- Images WebP/AVIF, lazy loading, dimensions explicites (pas de layout shift)
- Cible Lighthouse : Performance / Accessibilité / SEO / Bonnes pratiques > 95

---

## 10. Conventions de code

- Composants PascalCase (`ProjectCard.tsx`), fonctions camelCase, constantes UPPER_SNAKE_CASE
- TypeScript strict, aucun `any` non justifié
- Pas de code mort, pas d'imports inutilisés, pas de `console.log` en prod
- Commits conventionnels : `feat:`, `fix:`, `refactor:`, `style:`, `docs:`
- Branches : `main` (prod), `develop`, `feature/xxx`, `fix/xxx`

---

## 11. Ordre d'implémentation (commit à chaque étape)

1. Scaffold Astro + TypeScript + Tailwind + tokens CSS du design system
2. Setup Sanity Studio (4 schémas) + seed avec le contenu de la section 7
3. Client Sanity (`lib/sanity.ts`) + types TS alignés
4. Layout commun + Nav + Footer
5. Section Hero (fidèle à `maquette-homepage.html`)
6. Sections À propos, Compétences, Expériences, Projets, Statistiques
7. Page détail projet dynamique (`/projets/[slug]`)
8. Formulaire de contact + fonction serverless + Resend
9. SEO (meta, JSON-LD, sitemap, robots.txt) + audit accessibilité
10. Déploiement Vercel + variables d'environnement + test webhook Sanity → rebuild

À chaque étape : préférer un résultat fonctionnel et sobre plutôt qu'ajouter des fonctionnalités non demandées.

---

## 12. À ne surtout pas faire

- Template générique "portfolio developer" trouvable tel quel en ligne
- Jauges de compétences en pourcentage
- Couleurs hors palette définie
- Animations exagérées ou particules décoratives
- Statistiques, utilisateurs ou résultats inventés
- Présenter les projets comme des exercices scolaires
- Mélanger les librairies d'icônes
- Committer une clé API ou un secret dans le code
