import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { mergeSheet, parseProjectSheet, sameProject } from '@/lib/projectSheet';
import { validateSection } from '@/server/schemas';

const model = readFileSync('public/files/modele-fiche-projet.md', 'utf8');

const SHEET = `<!-- # Ignoré -->
# Gamma — Une boutique
- Ce que ça fait : Une boutique : simple, d'un coup.
- Domaine : éducation
- Technologies : React, Node.js
- Date : 2026-12
- Statut : Livré
- Site : https://gamma.example.com/a:b
- Code : [À compléter]
- Vidéo : javascript:alert(1)
- Couleur : bleu

## Le problème
Une phrase coupée
par l'éditeur.

- un **point**
  sur deux lignes
- un autre

## Décisions
- Ceci plutôt que cela | parce
  que
- [À compléter]

## Rubrique inventée
texte

# English version
- What it does : A shop, that's it.
## Decisions
- This rather than that | because
`;

describe('the project sheet', () => {
  const sheet = parseProjectSheet(SHEET.replace(/\n/g, '\r\n'));

  it('fills the fields of the form, in both languages', () => {
    expect(sheet.entry).toEqual({
      projectName: 'Gamma — Une boutique',
      summary: { fr: 'Une boutique : simple, d’un coup.', en: "A shop, that's it." },
      sector: { fr: 'Éducation', en: 'Education' },
      tags: ['React', 'Node.js'],
      date: '2026-12',
      status: 'delivered',
      demo: 'https://gamma.example.com/a:b',
      problem: { fr: 'Une phrase coupée par l’éditeur.\n\n• un point sur deux lignes\n• un autre', en: '' },
      decisions: { fr: 'Ceci plutôt que cela | parce que', en: 'This rather than that | because' },
    });
    expect(sheet.review).toContain('decisions');
  });

  it('says what is left to complete and what it could not read', () => {
    expect(sheet.notes).toHaveLength(4);
    expect(sheet.notes[0]).toBe('À compléter dans la fiche : Code, Décisions.');
    expect(sheet.notes.join(' ')).toMatch(/Vidéo.*Couleur.*Rubrique inventée/);
  });

  it('gives an entry the server accepts', () => {
    expect(validateSection('projects', [{ id: 1, featured: false, ...sheet.entry }]).ok).toBe(true);
  });

  it('refuses a file that is not a sheet, the blank model included', () => {
    expect(() => parseProjectSheet('bonjour')).toThrow(/Nom du projet introuvable/);
    expect(() => parseProjectSheet(model)).toThrow(/Nom du projet introuvable/);
  });

  it('knows every heading and line of the model, and publishes none of its hints', () => {
    const { entry, notes } = parseProjectSheet(model.replace('# [À compléter : nom du projet]', '# Test'));
    expect(entry).toEqual({ projectName: 'Test' });
    expect(notes).toHaveLength(1);
    expect(notes[0]).toMatch(/^À compléter/);
  });
});

describe('the lines that tell how a project was approached', () => {
  const { entry, notes } = parseProjectSheet(`# Delta
- Le problème en une phrase : Payer sans se déplacer.
- L'équipe : Deux personnes.
## Ma démarche
- Comprendre | Un carnet et des dates.
- Cadrer | [À compléter]
- Livrer | En ligne.
## Avant et après
- Un carnet. | Un reçu.
## Date par date
- 18 novembre | Le socle.
## Ce que je croyais au départ
Que tout le monde avait un e-mail.
# English version
- The problem in one sentence : Paying without travelling.
## Before and after
- A notebook. | A receipt.
`);

  it('reads them into their own fields, one step per line', () => {
    expect(entry).toEqual({
      projectName: 'Delta',
      hook: { fr: 'Payer sans se déplacer.', en: 'Paying without travelling.' },
      team: { fr: 'Deux personnes.', en: '' },
      approach: { fr: 'Comprendre | Un carnet et des dates.\nLivrer | En ligne.', en: '' },
      change: { fr: 'Un carnet. | Un reçu.', en: 'A notebook. | A receipt.' },
      timeline: { fr: '18 novembre | Le socle.', en: '' },
      assumption: { fr: 'Que tout le monde avait un e-mail.', en: '' },
    });
    expect(notes).toEqual(['À compléter dans la fiche : Ma démarche.']);
    expect(validateSection('projects', [{ id: 1, featured: false, ...entry }]).ok).toBe(true);
  });
});

describe('a sheet for a project already listed', () => {
  const sheet = parseProjectSheet('# Gamma\n- Ce que ça fait : Après.\n- Technologies : React');
  const known = {
    id: 7,
    projectName: 'Gamma — Une boutique',
    summary: { fr: 'Avant.', en: 'Before.' },
    tags: ['React'],
    images: [{ url: '/a.jpg' }],
    featured: true,
  };

  it('finds it by name, subtitle aside', () => {
    expect(sameProject([{ projectName: 'Autre' }, known], sheet)).toBe(known);
    expect(sameProject([{ projectName: 'Autre' }], sheet)).toBeUndefined();
  });

  it('replaces what it says and keeps the rest', () => {
    expect(mergeSheet(known, sheet)).toEqual({ entry: { ...known, summary: { fr: 'Après.', en: 'Before.' } }, review: ['summary'] });
  });
});
