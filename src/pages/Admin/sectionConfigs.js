// Field definitions + fallback defaults for every admin-editable section.
// Shared by ObjectEditor/ListEditor (generic form renderers) and AdminDashboard.
import { headerData } from '../../data/headerData';
import { aboutData } from '../../data/aboutData';
import { contactInfoData } from '../../data/contactInfoData';
import { skillsData } from '../../data/skillsData';
import { experienceData } from '../../data/experienceData';
import { educationData } from '../../data/educationData';
import { projectsData } from '../../data/projectsData';
import { servicesData } from '../../data/servicesData';
import { languagesData } from '../../data/languagesData';
import { languageLevels } from '../../data/languageLevels';
import { certificationsData } from '../../data/certificationsData';
import { achievementData } from '../../data/achievementData';
import { siteCopyFallback } from '../../data/siteCopyData';
import { themePalettes } from '../../theme/theme';

export const sectionConfigs = {
    siteCopy: {
        kind: 'object',
        title: 'Textes du site',
        fallback: siteCopyFallback,
        fields: [
            { key: 'servicesIntro', label: 'Introduction des services', type: 'bilingual-textarea' },
            { key: 'contactHeadline', label: 'Accroche de contact', type: 'bilingual-textarea' },
        ],
    },
    theme: {
        kind: 'object',
        title: 'Couleurs du site',
        fallback: { paletteName: 'midnight' },
        fields: [
            {
                key: 'paletteName',
                label: 'Palette de couleurs',
                type: 'select',
                options: Object.entries(themePalettes).map(([key, val]) => ({ value: key, label: val.label })),
            },
        ],
    },
    header: {
        kind: 'object',
        title: 'En-tête (Hero)',
        fallback: {
            name: headerData.name,
            title: headerData.title,
            description: headerData.description,
            photoUrl: typeof headerData.photoUrl === 'string' ? headerData.photoUrl : '',
            resumeUrl: typeof headerData.resumeUrl === 'string' ? headerData.resumeUrl : '',
            availabilityStatus: headerData.availabilityStatus || 'available',
            availabilityLabel: headerData.availabilityLabel || { fr: '', en: '' },
        },
        fields: [
            { key: 'name', label: 'Nom affiché', type: 'text' },
            { key: 'title', label: 'Titre / poste', type: 'bilingual-text' },
            { key: 'description', label: 'Description', type: 'bilingual-textarea' },
            { key: 'photoUrl', label: 'Photo de profil', type: 'image' },
            { key: 'resumeUrl', label: 'CV (PDF)', type: 'file', accept: 'application/pdf' },
            {
                key: 'availabilityStatus',
                label: 'Statut de disponibilité',
                type: 'select',
                options: [
                    { value: 'available', label: 'Disponible' },
                    { value: 'busy', label: 'Non disponible' },
                ],
            },
            { key: 'availabilityLabel', label: 'Texte affiché (ex: "Disponible pour un stage / CDI")', type: 'bilingual-text' },
        ],
    },
    about: {
        kind: 'object',
        title: 'À propos',
        fallback: {
            title: aboutData.title,
            description1: aboutData.description1,
            description2: aboutData.description2,
        },
        fields: [
            { key: 'title', label: 'Titre', type: 'bilingual-text' },
            { key: 'description1', label: 'Description (partie 1)', type: 'bilingual-textarea' },
            { key: 'description2', label: 'Description (partie 2)', type: 'bilingual-textarea' },
        ],
    },
    contactInfo: {
        kind: 'object',
        title: 'Coordonnées & réseaux',
        fallback: contactInfoData,
        fields: [
            { key: 'email', label: 'Email', type: 'text' },
            { key: 'phone', label: 'Téléphone', type: 'text' },
            { key: 'address', label: 'Adresse', type: 'bilingual-text' },
            { key: 'github', label: 'GitHub', type: 'text' },
            { key: 'linkedIn', label: 'LinkedIn', type: 'text' },
            { key: 'whatsapp', label: 'WhatsApp (lien wa.me)', type: 'text' },
            { key: 'facebook', label: 'Facebook', type: 'text' },
            { key: 'instagram', label: 'Instagram', type: 'text' },
            { key: 'twitter', label: 'Twitter / X', type: 'text' },
            { key: 'youtube', label: 'YouTube', type: 'text' },
            { key: 'medium', label: 'Medium', type: 'text' },
            { key: 'blogger', label: 'Blogger', type: 'text' },
            { key: 'stackOverflow', label: 'Stack Overflow', type: 'text' },
            { key: 'codepen', label: 'CodePen', type: 'text' },
            { key: 'reddit', label: 'Reddit', type: 'text' },
            { key: 'gitlab', label: 'GitLab', type: 'text' },
            { key: 'sheetAPI', label: 'Endpoint du formulaire de contact (optionnel)', type: 'text' },
        ],
    },
    skills: {
        kind: 'list',
        title: 'Stacks techniques',
        fallback: skillsData,
        fields: [
            { key: 'name', label: 'Nom', type: 'text' },
            { key: 'description', label: 'Description courte', type: 'bilingual-text' },
            {
                key: 'category',
                label: 'Catégorie',
                type: 'select',
                options: [
                    { value: 'backend', label: 'Backend' },
                    { value: 'frontend', label: 'Frontend' },
                    { value: 'database', label: 'Bases de données' },
                    { value: 'devops', label: 'DevOps' },
                    { value: 'design', label: 'Design & outils' },
                      { value: 'other', label: 'Autres' },
                ],
            },
            { key: 'iconUrl', label: 'Icône', type: 'image' },
        ],
        summarize: (item) => item.name,
    },
    experiences: {
        kind: 'list',
        title: 'Expériences',
        fallback: experienceData,
        fields: [
            { key: 'company', label: 'Entreprise', type: 'text' },
            { key: 'jobtitle', label: 'Poste', type: 'bilingual-text' },
            { key: 'startYear', label: 'Début', type: 'month' },
            { key: 'endYear', label: 'Fin', type: 'month', allowPresent: true },
            { key: 'context', label: 'Contexte (optionnel)', type: 'bilingual-textarea' },
            { key: 'role', label: 'Rôle (optionnel)', type: 'bilingual-textarea' },
            { key: 'responsibilities', label: 'Responsabilités (optionnel)', type: 'bilingual-textarea' },
            { key: 'technologies', label: 'Technologies (optionnel)', type: 'tags' },
            { key: 'results', label: 'Résultats (optionnel)', type: 'bilingual-textarea' },
        ],
        summarize: (item) => `${item.jobtitle?.fr || ''} — ${item.company} (${item.startYear}–${item.endYear})`,
    },
    education: {
        kind: 'list',
        title: 'Formations',
        fallback: educationData,
        fields: [
            { key: 'diploma', label: 'Diplôme', type: 'bilingual-text' },
            { key: 'institution', label: 'Établissement', type: 'bilingual-text' },
            { key: 'field', label: 'Filière (optionnel)', type: 'bilingual-text' },
            { key: 'level', label: 'Niveau (optionnel, ex: Bac+5)', type: 'bilingual-text' },
            { key: 'specialization', label: 'Spécialisation (optionnel)', type: 'bilingual-text' },
            { key: 'startYear', label: 'Début', type: 'month' },
            { key: 'endYear', label: 'Fin', type: 'month', allowPresent: true },
        ],
        summarize: (item) => `${item.diploma?.fr || item.course?.fr || ''} — ${item.institution?.fr || ''} (${item.startYear}–${item.endYear})`,
    },
    projects: {
        kind: 'list',
        title: 'Projets',
        fallback: projectsData,
        importDefaults: true,
        fields: [
            { key: 'projectName', label: 'Nom du projet', type: 'text' },
            {
                key: 'featured',
                label: 'Projet phare',
                type: 'checkbox',
                hint: "Les projets phares (4 au maximum, dans l'ordre de la liste) ont leur propre section sur la page d'accueil.",
            },
            { key: 'domain', label: 'Domaine (ex: Marketplace automobile)', type: 'bilingual-text' },
            {
                key: 'status',
                label: 'Statut',
                type: 'select',
                options: [
                    { value: '', label: 'Non précisé (rien affiché)' },
                    { value: 'delivered', label: 'Livré' },
                    { value: 'in-progress', label: 'En cours' },
                    { value: 'prototype', label: 'Prototype' },
                    { value: 'concept', label: 'Concept' },
                ],
            },
            { key: 'proof', label: 'Preuve courte, affichée au sommaire (ex: 138 tests). Uniquement un fait vérifiable.', type: 'bilingual-text' },
            { key: 'projectDesc', label: 'Description', type: 'bilingual-textarea' },
            { key: 'tags', label: 'Technologies', type: 'tags' },
            { key: 'code', label: 'Lien code (GitHub...)', type: 'text' },
            { key: 'demo', label: 'Lien démo', type: 'text' },
            { key: 'images', label: "Captures d'écran (figures de la page d'accueil)", type: 'gallery' },
            { key: 'imageUrl', label: 'Image de vignette (ancienne page Projets)', type: 'image' },
            { key: 'problem', label: 'Problème (optionnel, fiche détaillée)', type: 'bilingual-textarea' },
            { key: 'architecture', label: 'Architecture (optionnel)', type: 'bilingual-textarea' },
            { key: 'solution', label: 'Solution (optionnel)', type: 'bilingual-textarea' },
            { key: 'difficulties', label: 'Difficultés (optionnel)', type: 'bilingual-textarea' },
            { key: 'result', label: 'Résultat (optionnel)', type: 'bilingual-textarea' },
            { key: 'flowTitle', label: 'Titre du schéma (optionnel, ex: Le parcours d’une commande)', type: 'bilingual-text' },
            { key: 'flow', label: 'Schéma animé (optionnel) : une étape par ligne', type: 'bilingual-textarea' },
        ],
        summarize: (item) => item.projectName,
    },
    achievements: {
        kind: 'list',
        title: 'R\u00e9alisations',
        fallback: achievementData.achievements,
        fields: [
            { key: 'title', label: 'Titre', type: 'bilingual-text' },
            { key: 'details', label: 'Description', type: 'bilingual-textarea' },
            { key: 'date', label: 'Date', type: 'text' },
            { key: 'field', label: 'Domaine', type: 'text' },
            { key: 'image', label: 'Image', type: 'image' },
        ],
        summarize: (item) => item.title?.fr || item.title?.en || '',
    },
    services: {
        kind: 'list',
        title: 'Services',
        fallback: servicesData,
        fields: [
            { key: 'title', label: 'Titre', type: 'bilingual-text' },
            { key: 'description', label: 'Description', type: 'bilingual-textarea' },
            { key: 'iconUrl', label: 'Icône', type: 'image' },
        ],
        summarize: (item) => item.title?.fr || '',
    },
    languages: {
        kind: 'list',
        title: 'Langues parlées',
        fallback: languagesData,
        fields: [
            { key: 'name', label: 'Langue', type: 'bilingual-text' },
            {
                key: 'level',
                label: 'Niveau',
                type: 'select',
                options: languageLevels.map((l) => ({ value: l.value, label: l.fr })),
            },
        ],
        summarize: (item) => `${item.name?.fr || ''} — ${languageLevels.find((l) => l.value === item.level)?.fr || item.level || ''}`,
    },
    certifications: {
        kind: 'list',
        title: 'Certifications',
        fallback: certificationsData,
        fields: [
            { key: 'title', label: 'Titre', type: 'bilingual-text' },
            { key: 'issuer', label: 'Organisme', type: 'text' },
            { key: 'year', label: 'Année', type: 'text' },
            { key: 'url', label: 'Lien (optionnel)', type: 'text' },
        ],
        summarize: (item) => `${item.title?.fr || ''}${item.issuer ? ' — ' + item.issuer : ''}`,
    },
};

export const sectionOrder = [
    'theme',
    'siteCopy',
    'header',
    'about',
    'contactInfo',
    'skills',
    'experiences',
    'education',
    'languages',
    'certifications',
    'projects',
    'achievements',
    'services',
];
