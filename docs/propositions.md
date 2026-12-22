# Propositions : ce qui dépend de toi

Le site est prêt à afficher tout ce qui suit. Il manque seulement des informations ou des fichiers que toi seul peux donner.
Rien n'est inventé ici : chaque point est à remplir avec tes vrais faits.

Tes choix du 18 décembre 2026 sont appliqués : pas de comparaison « avant / après », l'accroche actuelle est gardée, le télétravail est indiqué, ton numéro s'appelle d'un toucher depuis la section Contact, le site reste sur romeo-kouame.vercel.app et aucune animation n'est ajoutée. Le bloc « En ce moment » n'est pas fait : l'accueil dit déjà ton poste actuel chez SAID.

---

## 1. Ce que toi seul peux remplir dans l'admin

La carte « À compléter » de l'accueil de l'admin te mène à chaque point qui manque.

- **Disponible à partir de** (En-tête et À propos) : par exemple « dès février 2027 ». Laisse vide si c'est tout de suite.
- **Dates des projets** (Projets › « Date de livraison ») : aujourd'hui seuls Polo ESATIC, Amara Bakayoko et Misoua en ont une.
  Avec les dates, le site pourra écrire « Django, depuis 2022 » à côté de chaque outil. Sans elles, il écrirait « depuis 2026 », ce qui est faux. Dis-moi quand c'est rempli et je l'ajoute.

---

## 2. Les preuves

**2.1. Recommandations LinkedIn.** La section Témoignages reste cachée tant qu'elle est vide.

1. Demande à 2 ou 3 personnes : un ancien responsable (SAID, KW Legal, Mandigo) ou un enseignant de l'ESATIC.
2. Message à envoyer :
   > Bonjour [prénom], j'aimerais beaucoup avoir ton avis sur notre travail ensemble sur [projet]. Est-ce que tu accepterais d'écrire 2 ou 3 phrases en recommandation sur LinkedIn ? Avec ton accord, je les citerais aussi sur mon portfolio, avec ton nom et ton poste. Merci !
3. Avec leur accord écrit, colle le texte dans Admin › Témoignages.

**2.2. Réalisations par poste.** Admin › Expériences › « Résultats ». Deux ou trois lignes par poste, sur ce modèle :
« [Verbe d'action] + [ce que tu as fait] + [l'effet, chiffré si tu le connais] ».

**2.3. Chiffres clés d'un projet.** Trois chiffres réels maximum : durée, nombre d'utilisateurs, temps gagné.

**2.4. Certifications et diplômes.** Admin › Certifications : le nom, l'organisme, l'année et le lien de vérification s'il y en a un.

**2.5. Seconde photo.** Une photo plus détendue pour la page À propos, en lumière naturelle et au format vertical.

---

## 3. Les études de cas

Seul Polo ESATIC est complet. Pour les autres, l'admin montre ce qui manque sur chaque fiche.

- **Captures manquantes** : DocOnline, EDU-CI, CINEDROME, SIRAWAY, Portfolio v2.
- **Amara Bakayoko** : relis la fiche, ses textes viennent de tes documents de préparation. Quand le site sera en production, passe le statut sur « Livré » et mets la vraie durée.
- **Misoua** : relis la fiche, ses textes viennent des trois dépôts (API, site, application Android) et du site en ligne. Quand le paiement en ligne sera ouvert ou l'application publiée, mets à jour « Le résultat » (et le statut si c'est fini).

**Architecture : premiers jets à relire.** Écrits seulement à partir des technologies et du résumé déjà saisis. Corrige, complète, puis colle dans Projets › « Pour aller plus loin : l'architecture ». Le bouton de traduction fait l'anglais.

- **DocOnline** : « Une API REST en Laravel, organisée en MVC, sert une interface React. Chaque requête porte un jeton JWT, et les droits dépendent du rôle : patient, médecin ou administrateur. Les comptes et les rendez-vous sont enregistrés dans une base MySQL. »
- **Portfolio Full Stack v2** : « Un backend Django expose une API REST et reçoit le formulaire de contact. Chaque message déclenche un e-mail envoyé par le SMTP de Gmail. Les pages sont mises en forme avec Tailwind CSS, en mode clair ou sombre, et le site est déployé sur Render. »
- **Site Mission Les Amis du Christ** : « Un site Django avec une base PostgreSQL, où sont enregistrés les actualités, les événements et les ressources. Les pages sont mises en forme avec Tailwind CSS et s'adaptent au téléphone. » À préciser : qui publie les contenus, et où le site est hébergé.
- **AUKAZ, EDU-CI, CINEDROME, SIRAWAY, IT Gala** : aucune technologie n'est saisie. Ajoute-les dans « Technologies » et je propose un texte.

**Le reste, quand tu as le temps :**

- **Ce que j'ai appris** : une difficulté réelle, et ce que tu ferais autrement.
- **Extrait de code** : 10 à 20 lignes dont tu es fier, sans clé ni donnée privée.
- **Vidéo** : 30 à 60 secondes d'écran avec OBS (gratuit), en 1080p. Sur YouTube en « non répertoriée », puis colle le lien.
- **Textes alternatifs des images** : une phrase qui dit ce que montre la capture.
- **Captures au format téléphone** : en 390 × 844 depuis le mode téléphone de Chrome (F12, puis Ctrl+Maj+M).

---

## 4. Visibilité

- **Google Search Console** : la balise de vérification est en ligne. Il te reste à cliquer sur « Valider », puis à envoyer `sitemap.xml` dans « Sitemaps ».
  Pour Bing, si tu veux : sur bing.com/webmasters, choisis « Importer depuis Google Search Console ».
- **Liens à partager** : ajoute `?ref=linkedin` au lien du site sur LinkedIn et `?ref=whatsapp` dans tes messages. L'accueil de l'admin te dira d'où viennent les visites.
- **Titre LinkedIn** : « Développeur Full-Stack web et mobile · Big Data & IA · Abidjan », aligné sur le site (voir docs/bio.md).

Déjà fait : le profil GitHub (dépôt `Romeo-Kouame`, avec AUKAZ, Polo ESATIC, Mission Les Amis du Christ, Amara Bakayoko, Misoua et IT Gala).

---

## 5. Tests que toi seul peux faire

- **Android d'entrée de gamme** : ouvre le site sur le téléphone le plus modeste que tu trouves. Vérifie que l'accueil s'affiche en moins de 5 secondes, que le fond animé ne fait pas ramer le défilement, et que le formulaire s'envoie. Note le modèle du téléphone.
- **Lecteur d'écran** : sur ordinateur, NVDA (gratuit) : navigue avec Tab et H (titres), envoie un message. Sur Android, TalkBack : balaie vers la droite pour parcourir l'accueil. Note ce qui est lu bizarrement.
- **Test recruteur** : le protocole est dans docs/test-recruteurs.md.

---

## 6. Sécurité et base de données

- **Préproduction par PR** : l'intégration Neon de Vercel peut créer une branche de base pour chaque PR, gratuitement dans les limites du plan. À activer dans Vercel › Integrations › Neon.
- **Rotation des secrets** : une fois par an (ou si un ordinateur est perdu), change le mot de passe d'application Gmail (`npm run mail:setup`), le secret de session et le mot de passe admin.
