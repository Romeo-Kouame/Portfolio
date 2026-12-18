// Fixed, pre-translated proficiency levels — avoids needing the auto-translate
// button (or manual bilingual typing) for a value that only ever has a few options.
export const languageLevels = [
  { value: 'A1', fr: 'A1 — Débutant', en: 'A1 — Beginner' },
  { value: 'A2', fr: 'A2 — Élémentaire', en: 'A2 — Elementary' },
  { value: 'B1', fr: 'B1 — Intermédiaire', en: 'B1 — Intermediate' },
  { value: 'B2', fr: 'B2 — Intermédiaire avancé', en: 'B2 — Upper Intermediate' },
  { value: 'C1', fr: 'C1 — Avancé', en: 'C1 — Advanced' },
  { value: 'C2', fr: 'C2 — Maîtrise', en: 'C2 — Mastery' },
  { value: 'fluent', fr: 'Courant', en: 'Fluent' },
  { value: 'native', fr: 'Langue maternelle', en: 'Native' },
];

// Values saved before the list existed, without a precise level.
const plainLevels = [
  { value: 'beginner', fr: 'Débutant', en: 'Beginner' },
  { value: 'intermediate', fr: 'Intermédiaire', en: 'Intermediate' },
  { value: 'advanced', fr: 'Avancé', en: 'Advanced' },
];

export function getLanguageLevelLabel(value: string, language: 'fr' | 'en') {
  const level = [...languageLevels, ...plainLevels].find((l) => l.value === value);
  return level ? level[language] : value;
}
