import type { Localized } from '@/lib/types';

/**
 * What each project lets people do, in three short points, for its card. Taken from the
 * published solutions; the points typed in /admin (field `points`) replace these.
 */
export const projectPoints: Record<string, Localized> = {
  'polo-esatic': {
    fr: 'Commander et payer sans créer de compte\nRepérer les paiements suspects avec trois alertes\nRéserver le stock à la validation seulement',
    en: 'Order and pay without an account\nSpot suspicious payments with three alerts\nReserve stock only once an order is approved',
  },
  misoua: {
    fr: 'Rappeler les loyers et compter les retards\nDonner un reçu daté à chaque paiement\nSuivre une panne jusqu’à la réparation',
    en: 'Send rent reminders and count late days\nGive a dated receipt for every payment\nFollow a breakdown until it is repaired',
  },
  aukaz: {
    fr: 'Comparer le prix aux annonces du même modèle\nContrôler chaque annonce avant de la publier\nÉcrire au vendeur et réserver une visite',
    en: 'Compare the price with ads for the same model\nCheck every ad before it is published\nMessage the seller and book a visit',
  },
  'amara-bakayoko': {
    fr: 'Acheter un livre en papier ou en numérique\nPayer en Mobile Money, vérifié par le serveur\nGérer la boutique depuis un téléphone',
    en: 'Buy a book on paper or as a digital copy\nPay with Mobile Money, checked by the server\nRun the shop from a phone',
  },
  'site-institutionnel': {
    fr: 'Trouver l’église la plus proche sur une carte\nChercher un sermon par thème ou par passage\nDonner son espace à l’équipe de chaque église',
    en: 'Find the nearest church on a map\nSearch sermons by topic or by passage\nGive the team of each church its own space',
  },
  'it-gala': {
    fr: 'Voter une fois par catégorie\nVendre des tickets avec un QR code unique\nContrôler les entrées avec un téléphone',
    en: 'Vote once per category\nSell tickets with a unique QR code\nCheck people in with a phone',
  },
  'observatoire-des-prix-alimentaires-en-cote-d-ivoire': {
    fr: 'Lire chaque bulletin PDF sans perdre un chiffre\nCalculer les variations et les alertes de prix\nSe mettre à jour seul, le lundi et le jeudi',
    en: 'Read every PDF bulletin without losing a figure\nCompute price changes and alerts\nUpdate itself every Monday and Thursday',
  },
  'coloc-campus': {
    fr: 'Décrire son budget, ses zones et ses conditions\nRecevoir des profils compatibles\nSe contacter une fois la demande acceptée',
    en: 'Describe a budget, areas and conditions\nGet matching profiles\nGet in touch once a request is accepted',
  },
  'racines-ivoire': {
    fr: 'Lire des récits courts sans connexion\nExplorer une frise et une carte\nVoir la source de chaque information',
    en: 'Read short stories offline\nExplore a timeline and a map\nSee the source of every fact',
  },
  tamis: {
    fr: 'Repérer et nettoyer les défauts d’un fichier\nProduire un tableau de bord\nJustifier chaque décision par des chiffres',
    en: 'Find and clean the faults of a file\nProduce a dashboard\nBack every decision with figures',
  },
};
