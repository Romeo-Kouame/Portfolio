// Field definitions and fallback defaults for every admin-editable section.
// Shared by ObjectEditor/ListEditor (generic form renderers) and AdminDashboard.
import {
  certificationsData,
  contactInfoData,
  educationData,
  experienceData,
  headerData,
  languagesData,
  projectsData,
  skillsData,
  usesData,
} from '../data/defaults';
import { languageLevels } from '../data/languageLevels';
import { slugify } from '../lib/format';
import { createElement } from 'react';
import { ProjectTilePreview } from './ProjectTilePreview';
import type { Bilingual, Check, Entry, GalleryImage, SectionConfig } from './types';

const filled = (value: unknown): boolean => {
  if (!value) return false;
  if (typeof value === 'string') return Boolean(value.trim());
  const bilingual = value as Bilingual;
  return Boolean(bilingual.fr?.trim() || bilingual.en?.trim());
};

const fr = (value: unknown): string => (typeof value === 'string' ? value : (value as Bilingual | undefined)?.fr || '');

/**
 * What every project page should tell, as decided with the owner. The problem, the
 * solution, the role and the technologies make it a case study (isCaseStudy).
 */
export const PROJECT_CHECKS: Check[] = [
  { label: 'ce que ça fait', keys: ['summary'], done: (item) => filled(item.summary) },
  { label: 'domaine', keys: ['sector'], done: (item) => filled(item.sector) },
  { label: 'problème', keys: ['problem'], done: (item) => filled(item.problem) },
  { label: 'votre démarche', keys: ['approach'], done: (item) => filled(item.approach) },
  { label: 'solution', keys: ['solution'], done: (item) => filled(item.solution) },
  { label: 'votre rôle', keys: ['role'], done: (item) => filled(item.role) },
  { label: 'technologies', keys: ['tags'], done: (item) => Array.isArray(item.tags) && item.tags.length > 0 },
  { label: 'stack et pourquoi', keys: ['stackWhy'], done: (item) => filled(item.stackWhy) },
  { label: 'durée', keys: ['duration'], done: (item) => filled(item.duration) },
  { label: 'lien de visionnage', keys: ['demo', 'video'], done: (item) => filled(item.demo) || filled(item.video) },
  {
    label: 'capture d’écran',
    keys: ['images'],
    done: (item) => (Array.isArray(item.images) && item.images.length > 0) || filled(item.imageUrl),
  },
];

export function projectGaps(item: Entry): string[] {
  return PROJECT_CHECKS.filter((check) => !check.done(item)).map((check) => check.label);
}

const statusOptions = [
  { value: '', label: 'Non précisé (rien affiché)' },
  { value: 'delivered', label: 'Livré' },
  { value: 'in-progress', label: 'En cours' },
  { value: 'prototype', label: 'Prototype' },
  { value: 'concept', label: 'Concept' },
];

export const sectionConfigs: Record<string, SectionConfig> = {
  header: {
    kind: 'object',
    title: 'En-tête et À propos',
    previewPath: '/',
    fallback: headerData,
    fields: [
      { key: 'name', label: 'Nom affiché', type: 'text', group: 'L’essentiel' },
      { key: 'tagline', label: "Accroche (la phrase principale de l'accueil : ce que vous apportez, en une ligne)", type: 'bilingual-text' },
      { key: 'title', label: 'Titre / poste', type: 'bilingual-text' },
      { key: 'description', label: 'Description courte (page Parcours)', type: 'bilingual-textarea' },
      {
        key: 'about',
        group: 'À propos et recherche',
        label: 'Texte de la page À propos (laisser vide pour reprendre la description). Une ligne vide sépare deux paragraphes.',
        type: 'bilingual-textarea',
      },
      { key: 'seeking', label: 'Ce que je cherche (type de poste, ville, télétravail)', type: 'bilingual-textarea' },
      { key: 'availableFrom', label: 'Disponible à partir de (ex : janvier 2027)', type: 'bilingual-text' },
      { key: 'interests', label: 'Centres d’intérêt : un par ligne', type: 'bilingual-textarea' },
      { key: 'photoUrl', label: 'Photo de profil', type: 'image', group: 'Photo et CV' },
      { key: 'resumeUrl', label: 'CV en français (PDF)', type: 'file', accept: 'application/pdf' },
      { key: 'resumeUrlEn', label: 'CV en anglais (PDF, proposé sur les pages en anglais)', type: 'file', accept: 'application/pdf' },
      {
        key: 'availabilityStatus',
        group: 'Disponibilité',
        label: 'Statut de disponibilité',
        type: 'select',
        options: [
          { value: 'available', label: 'Disponible' },
          { value: 'busy', label: 'Non disponible' },
        ],
      },
      { key: 'availabilityLabel', label: 'Texte affiché (ex : « Disponible pour un CDI »)', type: 'bilingual-text' },
    ],
  },
  contactInfo: {
    kind: 'object',
    title: 'Coordonnées et réseaux',
    previewPath: '/contact',
    fallback: contactInfoData,
    fields: [
      { key: 'email', label: 'E-mail', type: 'text', group: 'Pour vous joindre' },
      { key: 'phone', label: 'Téléphone', type: 'text' },
      { key: 'whatsapp', label: 'WhatsApp (lien wa.me)', type: 'text' },
      { key: 'address', label: 'Adresse', type: 'bilingual-text' },
      { key: 'github', label: 'GitHub', type: 'text', group: 'Réseaux' },
      { key: 'linkedIn', label: 'LinkedIn', type: 'text' },
      { key: 'facebook', label: 'Facebook', type: 'text' },
      { key: 'instagram', label: 'Instagram', type: 'text' },
      { key: 'twitter', label: 'Twitter / X', type: 'text' },
      { key: 'youtube', label: 'YouTube', type: 'text' },
      { key: 'medium', label: 'Medium', type: 'text' },
      { key: 'stackOverflow', label: 'Stack Overflow', type: 'text' },
      { key: 'gitlab', label: 'GitLab', type: 'text' },
      {
        key: 'booking',
        group: 'Rendez-vous',
        label: 'Prise de rendez-vous : lien de votre agenda en ligne (Cal.com, Google Agenda… facultatif)',
        type: 'text',
      },
    ],
  },
  projects: {
    kind: 'list',
    title: 'Projets',
    intro:
      'Toutes les fiches ont la même forme : nom, domaine, description, public, rôle, technologies, durée, statut et liens. Avec le problème, la solution, votre rôle et les technologies, un projet passe dans « Études de cas » ; sinon il reste dans « Autres projets ». Le compteur en haut indique ce qui manque.',
    fallback: projectsData,
    importDefaults: true,
    draftFromLinks: true,
    sheetModel: '/files/modele-fiche-projet.md',
    previewPath: (item) => (item && typeof item.projectName === 'string' ? `/projets/${slugify(item.projectName)}` : '/projets'),
    preview: (item) => createElement(ProjectTilePreview, { entry: item }),
    checks: PROJECT_CHECKS,
    picture: (item) =>
      (Array.isArray(item.images) ? (item.images as GalleryImage[]).find((image) => image?.url)?.url : undefined) || fr(item.imageUrl) || undefined,
    fields: [
      { key: 'projectName', group: 'L’essentiel', label: '1. Nom du projet', type: 'text' },
      {
        key: 'summary',
        label: '1 bis. Ce que ça fait, en une phrase simple (affichée en premier dans la galerie)',
        type: 'bilingual-text',
        placeholder: 'Les étudiants commandent leur polo et le paient en mobile money.',
      },
      {
        key: 'hook',
        label: '1 ter. Le problème en une phrase : c’est la phrase de la carte (90 signes au plus)',
        type: 'bilingual-text',
        placeholder: 'Vendre un polo sans compte client et sans faux paiements.',
      },
      {
        key: 'points',
        label: 'En trois points : ce que le projet permet de faire, une ligne courte par point (45 signes au plus)',
        type: 'bilingual-textarea',
        placeholder: 'Commander sans créer de compte\nRepérer les paiements suspects\nSuivre sa commande',
      },
      { key: 'sector', label: 'Domaine (le même mot sur la carte, la fiche et le filtre)', type: 'domain' },
      {
        key: 'audience',
        label: '1 quater. Pour qui : les vrais utilisateurs',
        type: 'bilingual-text',
        placeholder: 'Les étudiants et les trésorières qui vérifient les paiements.',
      },
      {
        key: 'problem',
        group: 'Le récit',
        label: '2. Le problème rencontré : qui avait besoin de quoi, et pourquoi c’était difficile',
        type: 'bilingual-textarea',
      },
      {
        key: 'approach',
        label: '2 bis. Ma démarche : cinq lignes, « Étape | ce que vous avez vraiment fait »',
        type: 'bilingual-textarea',
        placeholder: 'Comprendre | …\nCadrer | …\nConstruire | …\nVérifier | …\nLivrer | …',
      },
      { key: 'solution', label: '3. La solution : trois points, un par ligne, chacun commence par « • »', type: 'bilingual-textarea' },
      { key: 'role', label: 'Votre rôle : ce que vous avez fait, vous', type: 'bilingual-textarea' },
      { key: 'team', label: 'L’équipe : qui a fait le reste (vide si vous étiez seul)', type: 'bilingual-textarea' },
      {
        group: 'Stack et durée',
        key: 'stackWhy',
        label: '4. La stack et pourquoi : une technologie par ligne, « Technologie | pourquoi ce choix »',
        type: 'bilingual-textarea',
        placeholder: 'Django REST Framework | Une API découpée en apps, avec des droits vérifiés côté serveur.',
      },
      { key: 'tags', label: '4 bis. Technologies (pour les filtres), séparées par des virgules', type: 'tags' },
      { key: 'duration', label: '5. Durée de réalisation (ex : 3 jours, 2 mois)', type: 'bilingual-text' },
      { key: 'date', label: 'Date de livraison ou de dernière mise à jour', type: 'month' },
      { key: 'images', group: 'Captures et logo', label: 'Captures d’écran, avec un texte alternatif qui décrit ce qu’on voit', type: 'gallery' },
      { key: 'logoUrl', label: 'Logo (facultatif, carré, fond transparent)', type: 'image' },
      { key: 'demo', group: 'Liens', label: '6. Lien de visionnage : le site ou l’application en ligne', type: 'text' },
      { key: 'video', label: '6 bis. Vidéo de démonstration (YouTube, Vimeo… facultatif)', type: 'text' },
      { key: 'code', label: 'Lien vers le code (GitHub…)', type: 'text' },
      { key: 'codeNote', label: 'Pourquoi le code n’est pas public (affiché seulement sans lien vers le code)', type: 'bilingual-text' },
      { key: 'projectDesc', group: 'Classement', label: 'Description en deux phrases (fiche du projet et partage)', type: 'bilingual-textarea' },
      { key: 'domain', label: 'Sous-titre, si le nom n’en a pas (ex : Marketplace automobile)', type: 'bilingual-text' },
      { key: 'status', label: 'Statut (un tampon n’apparaît que s’il est renseigné)', type: 'select', options: statusOptions },
      {
        key: 'featured',
        label: 'Projet phare',
        type: 'checkbox',
        hint: 'Les projets phares (4 au maximum, dans l’ordre de la liste) sont mis en avant sur l’accueil.',
      },
      { key: 'archived', label: 'Archiver', type: 'checkbox', hint: 'Le projet reste en ligne mais sort des listes : il apparaît dans « Archives ».' },
      {
        key: 'constraints',
        group: 'Pour aller plus loin',
        label: 'Contraintes : ce qui a pesé sur vos choix, comme le délai, le budget ou le réseau (facultatif)',
        type: 'bilingual-textarea',
      },
      {
        key: 'decisions',
        label: 'Décisions : une par ligne, « Ceci plutôt que cela | pourquoi, et ce que ça a coûté ». La première est mise en avant comme décision clé.',
        type: 'bilingual-textarea',
        placeholder: 'Un paiement vérifié par le serveur plutôt que par capture d’écran | Plus long à construire, mais impossible à falsifier.',
      },
      { key: 'architecture', label: 'Pour aller plus loin : l’architecture (facultatif)', type: 'bilingual-textarea' },
      { key: 'difficulties', label: 'Pour aller plus loin : les difficultés (facultatif)', type: 'bilingual-textarea' },
      { key: 'result', label: 'Pour aller plus loin : le résultat (facultatif)', type: 'bilingual-textarea' },
      {
        key: 'change',
        label: 'Avant et après : une ligne, « comment c’était avant | ce qui a changé » (facultatif)',
        type: 'bilingual-textarea',
        placeholder: 'Un cahier et des dates contestées. | Un reçu daté à chaque paiement.',
      },
      {
        key: 'assumption',
        label: 'Ce que vous croyiez au départ, et ce que vous avez découvert (facultatif, seulement si c’est vrai)',
        type: 'bilingual-textarea',
      },
      {
        key: 'timeline',
        label: 'Date par date : une ligne par étape, « Date | ce qui a été fait » (facultatif)',
        type: 'bilingual-textarea',
        placeholder: '18 novembre | Le socle de l’API et la base de données.',
      },
      {
        key: 'traces',
        label: 'Traces du travail : croquis, schémas, premières versions, avec leur description (facultatif, rien de confidentiel)',
        type: 'gallery',
      },
      { key: 'lessons', label: 'Pour aller plus loin : ce que vous feriez autrement aujourd’hui (facultatif)', type: 'bilingual-textarea' },
      { key: 'snippet', label: 'Un extrait de code dont vous êtes fier (facultatif, aucune donnée secrète)', type: 'textarea' },
      { key: 'snippetNote', label: 'Ce que montre l’extrait de code (facultatif)', type: 'bilingual-textarea' },
      { key: 'flowTitle', label: 'Titre du schéma (facultatif, ex : Le parcours d’une commande)', type: 'bilingual-text' },
      { key: 'flow', label: 'Schéma (facultatif) : une étape par ligne', type: 'bilingual-textarea' },
      {
        key: 'figures',
        group: 'Anciens champs, plus affichés',
        label: 'Chiffres (facultatif, plus affichés sur le site) : un par ligne, « valeur | libellé ».',
        type: 'bilingual-textarea',
      },
      { key: 'proof', label: 'Preuve courte (facultatif, plus affichée sur le site)', type: 'bilingual-text' },
    ],
    // What is missing shows under the name, from `checks`.
    summarize: (item) => `${String(item.projectName || '')}${item.archived ? ' · archivé' : ''}`,
  },
  skills: {
    kind: 'list',
    title: 'Stack technique',
    previewPath: '/parcours#stack',
    fallback: skillsData,
    fields: [
      { key: 'name', label: 'Nom', type: 'text' },
      { key: 'description', label: 'Description courte', type: 'bilingual-text' },
      {
        key: 'category',
        label: 'Catégorie',
        type: 'select',
        options: [
          { value: 'backend', label: 'Back-end' },
          { value: 'frontend', label: 'Front-end' },
          { value: 'database', label: 'Bases de données' },
          { value: 'devops', label: 'DevOps' },
          { value: 'design', label: 'Design et outils' },
          { value: 'other', label: 'Autres' },
        ],
      },
      { key: 'iconUrl', label: 'Icône', type: 'image' },
    ],
    summarize: (item) => String(item.name || ''),
  },
  experiences: {
    kind: 'list',
    title: 'Expériences',
    previewPath: '/parcours',
    fallback: experienceData,
    fields: [
      { key: 'company', label: 'Entreprise', type: 'text' },
      { key: 'logoUrl', label: 'Logo (facultatif, sur fond blanc ou transparent)', type: 'image' },
      { key: 'jobtitle', label: 'Poste', type: 'bilingual-text' },
      { key: 'startYear', label: 'Début', type: 'month' },
      { key: 'endYear', label: 'Fin', type: 'month', allowPresent: true },
      { key: 'context', label: 'Contexte (facultatif)', type: 'bilingual-textarea' },
      { key: 'role', label: 'Rôle (facultatif)', type: 'bilingual-textarea' },
      { key: 'responsibilities', label: 'Missions : une par ligne, concrètes (facultatif)', type: 'bilingual-textarea' },
      { key: 'technologies', label: 'Technologies (facultatif)', type: 'tags' },
      { key: 'results', label: 'Résultats (facultatif, uniquement des faits)', type: 'bilingual-textarea' },
    ],
    summarize: (item) => `${fr(item.jobtitle)} — ${String(item.company || '')} (${String(item.startYear || '')}–${String(item.endYear || '')})`,
  },
  education: {
    kind: 'list',
    title: 'Formation',
    previewPath: '/parcours',
    fallback: educationData,
    fields: [
      { key: 'diploma', label: 'Diplôme', type: 'bilingual-text' },
      { key: 'institution', label: 'Établissement', type: 'bilingual-text' },
      { key: 'logoUrl', label: 'Logo (facultatif, sur fond blanc ou transparent)', type: 'image' },
      { key: 'field', label: 'Filière (facultatif)', type: 'bilingual-text' },
      { key: 'level', label: 'Niveau (facultatif, ex : Bac+5)', type: 'bilingual-text' },
      { key: 'specialization', label: 'Spécialisation (facultatif)', type: 'bilingual-text' },
      { key: 'thesis', label: 'Sujet du mémoire ou du projet de fin d’études (facultatif)', type: 'bilingual-text' },
      { key: 'startYear', label: 'Début', type: 'month' },
      { key: 'endYear', label: 'Fin', type: 'month', allowPresent: true },
    ],
    summarize: (item) => `${fr(item.diploma) || fr(item.course)} — ${fr(item.institution)} (${String(item.startYear || '')}–${String(item.endYear || '')})`,
  },
  certifications: {
    kind: 'list',
    title: 'Certifications',
    previewPath: '/parcours',
    fallback: certificationsData,
    fields: [
      { key: 'name', label: 'Certification', type: 'bilingual-text' },
      { key: 'issuer', label: 'Organisme', type: 'text' },
      { key: 'date', label: 'Date d’obtention', type: 'month' },
      { key: 'url', label: 'Lien de vérification (facultatif)', type: 'text' },
    ],
    summarize: (item) => `${fr(item.name)} — ${String(item.issuer || '')}`,
  },
  languages: {
    kind: 'list',
    title: 'Langues parlées',
    previewPath: '/a-propos',
    fallback: languagesData,
    fields: [
      { key: 'name', label: 'Langue', type: 'bilingual-text' },
      { key: 'level', label: 'Niveau', type: 'select', options: languageLevels.map((l) => ({ value: l.value, label: l.fr })) },
    ],
    summarize: (item) => `${fr(item.name)} — ${languageLevels.find((l) => l.value === item.level)?.fr || String(item.level || '')}`,
  },
  // Quotes from real people only, with their agreement: never invented.
  testimonials: {
    kind: 'list',
    title: 'Témoignages',
    previewPath: '/',
    fallback: [],
    fields: [
      { key: 'quote', label: 'Citation (avec l’accord de la personne)', type: 'bilingual-textarea' },
      { key: 'name', label: 'Nom', type: 'text' },
      { key: 'role', label: 'Poste et entreprise', type: 'bilingual-text' },
    ],
    summarize: (item) => String(item.name || 'Témoignage'),
  },
  uses: {
    kind: 'list',
    title: 'Outils (page /outils)',
    intro: 'Le matériel et les logiciels avec lesquels vous travaillez. La page n’existe que si au moins un outil est listé.',
    previewPath: '/outils',
    fallback: usesData,
    fields: [
      { key: 'name', label: 'Nom (ex : VS Code, ThinkPad T14)', type: 'text' },
      { key: 'category', label: 'Catégorie (ex : Matériel, Éditeur, Terminal)', type: 'bilingual-text' },
      { key: 'description', label: 'Pourquoi / comment vous l’utilisez', type: 'bilingual-text' },
    ],
    summarize: (item) => String(item.name || 'Outil'),
  },
};

/** The sections, by what they tell: how the menu and the « Contenu » screen are arranged. */
export const SECTION_GROUPS = [
  { title: 'Profil', keys: ['header', 'contactInfo', 'languages'] },
  { title: 'Parcours', keys: ['experiences', 'education', 'certifications'] },
  { title: 'Travaux', keys: ['projects', 'skills', 'uses', 'testimonials'] },
];

export const sectionOrder = ['header', 'projects', 'experiences', 'education', 'certifications', 'skills', 'languages', 'testimonials', 'contactInfo', 'uses'];
