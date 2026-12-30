import type { Localized } from '@/lib/types';

/**
 * Plain versions of the published project texts: what was built in four points, the result
 * in one line. Nothing here says more than the text it stands for. `for` is the mark of the
 * published text (see textMark): once that text is edited in /admin, the edited one shows.
 */
export interface PlainText {
  solution?: { for: string; text: Localized };
  result?: { for: string; text: Localized };
  /** The result in one line, for the summary at the top of the page. */
  outcome?: { for: string; text: Localized };
}

export const plainTexts: Record<string, PlainText> = {
  'polo-esatic': {
    solution: {
      for: '2048bb4f',
      text: {
        fr: `• Commande : elle suit 7 étapes, et une règle dit qui peut faire quoi à chacune.
• Décision : deux trésorières ne peuvent pas traiter la même commande en même temps, et chaque décision est gardée.
• Fraude : trois alertes signalent une capture déjà utilisée, une référence déjà utilisée ou un stock insuffisant.
• Prix et stock : le serveur recalcule chaque prix et ne réserve le stock qu’à la validation.`,
        en: `• Order: it goes through 7 stages, and a rule says who can do what at each one.
• Decision: two treasurers cannot handle the same order at the same time, and every decision is kept.
• Fraud: three alerts flag a screenshot already used, a reference already used or too little stock.
• Price and stock: the server works out every price again and reserves stock only on approval.`,
      },
    },
    result: {
      for: 'dda8d9b5',
      text: {
        fr: '138 tests automatisés réussis, pour une livraison en 3 jours (18–20 novembre 2026). Le projet est prêt pour la mise en production, avec un guide de déploiement.',
        en: '138 automated tests passing, delivered in 3 days (18–20 November 2026). The project is ready for production, with a deployment guide.',
      },
    },
    outcome: { for: 'dda8d9b5', text: { fr: '138 tests automatisés réussis, livré en 3 jours.', en: '138 automated tests passing, delivered in 3 days.' } },
  },
  misoua: {
    solution: {
      for: 'd039f9a2',
      text: {
        fr: `• Loyers : Misoua envoie les rappels, compte les retards au jour près et crée un reçu daté à chaque paiement, même en espèces.
• Preuves : chaque reçu, quittance ou bail porte un code qui permet de vérifier qu’il est authentique.
• Pannes : le locataire envoie une photo et suit la panne jusqu’à la réparation.
• Échanges : chaque logement a sa conversation, et Willy, l’assistant, répond à partir des articles d’aide.`,
        en: `• Rent: Misoua sends the reminders, counts late days and creates a dated receipt for every payment, even in cash.
• Proof: every receipt or lease carries a code that shows it is genuine.
• Breakdowns: the tenant sends a photo and follows the breakdown until it is repaired.
• Messages: every home has its own conversation, and Willy, the assistant, answers from the help articles.`,
      },
    },
    outcome: {
      for: '77269a81',
      text: {
        fr: 'Le site et l’API sont en ligne, l’application Android est en cours de finition.',
        en: 'The website and the API are live, the Android app is being finished.',
      },
    },
  },
  aukaz: {
    solution: {
      for: 'ac01b924',
      text: {
        fr: `• Prix : il est comparé à des annonces du même modèle et reçoit une étiquette, « Bonne affaire », « Prix juste » ou « À débattre ».
• Papiers : chaque annonce est contrôlée avant sa publication et montre les documents fournis par le vendeur.
• Arnaques : la messagerie repère les demandes d’acompte et les numéros de téléphone.
• Visite : l’acheteur réserve une visite, puis paie le vendeur directement après avoir vu la voiture.`,
        en: `• Price: it is compared with ads for the same model and gets a label, good deal, fair price or open to negotiation.
• Papers: every ad is checked before it is published and shows the documents the seller provided.
• Scams: the messaging spots requests for a deposit and phone numbers.
• Visit: the buyer books a visit, then pays the seller directly after seeing the car.`,
      },
    },
    outcome: {
      for: '36ff3a12',
      text: { fr: 'En ligne sur aukaz.ci en version bêta, avec de vraies annonces.', en: 'Live on aukaz.ci as a beta, with real ads.' },
    },
  },
  'site-institutionnel': {
    solution: {
      for: '98bcd095',
      text: {
        fr: `• Cultes : l’accueil annonce le prochain culte et aide à trouver l’église la plus proche sur une carte.
• Sermons : ils se cherchent par thème, par prédicateur ou par passage biblique.
• Prière : une demande s’envoie sans créer de compte.
• Équipe : chaque responsable gère les contenus, les présences et le planning de sa propre église.`,
        en: `• Services: the home page announces the next service and helps find the nearest church on a map.
• Sermons: they can be searched by topic, by preacher or by Bible passage.
• Prayer: a request is sent without creating an account.
• Team: every leader runs the content, attendance and schedule of their own church.`,
      },
    },
    outcome: {
      for: '1a43fed8',
      text: {
        fr: 'Une première version est en ligne, avec les pages des six églises et l’espace de l’équipe.',
        en: 'A first version is live, with the pages of the six churches and the team’s space.',
      },
    },
  },
  'amara-bakayoko': {
    solution: {
      for: 'c7754ec7',
      text: {
        fr: `• Boutique : chaque livre existe en papier ou en numérique.
• Paiement : il se fait en Mobile Money, et une commande n’est marquée payée qu’une fois le paiement vérifié.
• Livraison : le livre numérique arrive tout seul, par un lien de téléchargement.
• Gestion : l’auteur ajoute un livre, change un prix et suit les commandes depuis son téléphone.`,
        en: `• Shop: every book exists on paper or as a digital copy.
• Payment: it is made with Mobile Money, and an order is marked paid only once the payment is checked.
• Delivery: the digital book arrives by itself, through a download link.
• Management: the author adds a book, changes a price and follows orders from a phone.`,
      },
    },
  },
  'it-gala': {
    solution: {
      for: 'dda2954b',
      text: {
        fr: `• Vote : chaque étudiant vote une fois par catégorie et peut changer d’avis jusqu’à la clôture.
• Tickets : la caisse émet un ticket avec un QR code unique, envoyé par e-mail.
• Entrée : le contrôleur scanne le code avec son téléphone, et un ticket déjà utilisé est signalé.
• Résultats : une page « Grand écran » les affiche quand les organisateurs le décident.`,
        en: `• Vote: every student votes once per category and can change their mind until voting closes.
• Tickets: the desk issues a ticket with a unique QR code, sent by email.
• Entrance: the code is scanned with a phone, and a ticket already used is flagged.
• Results: a big-screen page shows them when the organisers decide.`,
      },
    },
    outcome: { for: 'a987b3cc', text: { fr: 'La plateforme a servi pour le gala du 6 juin 2026.', en: 'The platform was used for the gala of 6 June 2026.' } },
  },
  'observatoire-des-prix-alimentaires-en-cote-d-ivoire': {
    solution: {
      for: 'b669e388',
      text: {
        fr: `• Lecture : chaque bulletin PDF est lu en entier, et rejeté si un seul nombre se perd.
• Comparaison : les noms sont harmonisés, puis les variations et les alertes sont calculées.
• Accès : les prix se consultent sur le site et se récupèrent en JSON ou en CSV.
• Mise à jour : elle tourne seule le lundi et le jeudi, avec des sauvegardes et une surveillance quotidienne.`,
        en: `• Reading: every PDF bulletin is read in full, and rejected if a single number is lost.
• Comparison: names are made consistent, then changes and alerts are computed.
• Access: prices can be read on the website and fetched as JSON or CSV.
• Updates: they run by themselves on Mondays and Thursdays, with backups and daily monitoring.`,
      },
    },
    outcome: {
      for: 'f3314f3f',
      text: {
        fr: '157 599 prix tirés de 97 bulletins, de janvier 2024 à décembre 2026.',
        en: '157,599 prices from 97 bulletins, January 2024 to December 2026.',
      },
    },
  },
  'coloc-campus': {
    solution: {
      for: '5c508492',
      text: {
        fr: `• Recherche : l’étudiant indique son budget, ses zones, sa date d’entrée et ses conditions indispensables.
• Profils : l’application propose ceux qui sont compatibles, ou presque.
• Contact : une fois la demande acceptée, les deux étudiants ont un lien WhatsApp et des outils de prévention.
• Contrôle : un espace d’administration sert à vérifier les documents étudiants et à traiter les signalements.`,
        en: `• Search: the student gives a budget, areas, a move-in date and must-have conditions.
• Profiles: the app suggests those that match, or nearly match.
• Contact: once a request is accepted, both students get a WhatsApp link and safety tools.
• Checks: an administration space is used to check student documents and handle reports.`,
      },
    },
    outcome: { for: 'cc519efb', text: { fr: 'Le site web et l’API sont en ligne.', en: 'The website and the API are live.' } },
  },
  'racines-ivoire': {
    solution: {
      for: 'a24544b1',
      text: {
        fr: `• Récits : des histoires courtes, une frise chronologique, une carte détaillée et des mini-quiz.
• Sources : chaque information indique son niveau de certitude et d’où elle vient.
• Hors ligne : l’application se lit sans connexion.
• Rédaction : un espace à part sert à écrire et à valider les contenus.`,
        en: `• Stories: short stories, a timeline, a detailed map and mini quizzes.
• Sources: every fact shows how certain it is and where it comes from.
• Offline: the app can be read without a connection.
• Writing: a separate space is used to write and approve the content.`,
      },
    },
    outcome: {
      for: '1e66815a',
      text: {
        fr: 'Les premières versions de test fonctionnent et l’espace de rédaction est opérationnel.',
        en: 'The first test versions work and the writing space is up and running.',
      },
    },
  },
  tamis: {
    solution: {
      for: '199e0ea6',
      text: {
        fr: `• Diagnostic : Tamis lit un fichier CSV ou Excel et en repère les défauts.
• Nettoyage : il est validé à la main ou automatique.
• Décisions : un tableau de bord et des recommandations, chacune avec ses preuves chiffrées.
• Aide : un assistant répond aux questions à partir de la documentation.`,
        en: `• Diagnosis: Tamis reads a CSV or Excel file and finds its faults.
• Cleaning: it is approved by hand or automatic.
• Decisions: a dashboard and recommendations, each with its figures as proof.
• Help: an assistant answers questions from the documentation.`,
      },
    },
    outcome: { for: '54f494a5', text: { fr: 'Le site, l’API et la démo publique sont en ligne.', en: 'The website, the API and the public demo are live.' } },
  },
};

/**
 * One fact per step of the method, each from another project, told in one whole sentence
 * from what its page says. The approach typed for a project in /admin comes first.
 */
export const methodFacts: { slug: string; text: Localized }[] = [
  {
    slug: 'misoua',
    text: {
      fr: 'Beaucoup de loyers se suivent encore dans un cahier, sans reçu pour le locataire.',
      en: 'Many rents are still tracked in a notebook, with no receipt for the tenant.',
    },
  },
  {
    slug: 'site-institutionnel',
    text: {
      fr: 'Les pages des six églises d’abord, les dons par Mobile Money ensuite.',
      en: 'The pages of the six churches first, Mobile Money donations later.',
    },
  },
  {
    slug: 'aukaz',
    text: {
      fr: 'Les comptes et la base de données d’abord, puis chaque métier dans son propre module.',
      en: 'Accounts and the database first, then each part of the business in its own module.',
    },
  },
  {
    slug: 'polo-esatic',
    text: {
      fr: 'Une capture de paiement déjà utilisée déclenche une alerte pour la trésorière.',
      en: 'A payment screenshot that was already used raises an alert for the treasurer.',
    },
  },
  {
    slug: 'observatoire-des-prix-alimentaires-en-cote-d-ivoire',
    text: {
      fr: 'Les prix se mettent à jour seuls deux fois par semaine, avec des sauvegardes.',
      en: 'Prices update themselves twice a week, with backups.',
    },
  },
];
