// Fixed, pre-translated proficiency levels — avoids needing the auto-translate
// button (or manual bilingual typing) for a value that only ever has 5 options.
export const languageLevels = [
    { value: 'beginner', fr: 'Débutant', en: 'Beginner' },
    { value: 'intermediate', fr: 'Intermédiaire', en: 'Intermediate' },
    { value: 'advanced', fr: 'Avancé', en: 'Advanced' },
    { value: 'fluent', fr: 'Courant', en: 'Fluent' },
    { value: 'native', fr: 'Natif', en: 'Native' },
];

export function getLanguageLevelLabel(value, language) {
    const level = languageLevels.find((l) => l.value === value);
    return level ? level[language] : value;
}
