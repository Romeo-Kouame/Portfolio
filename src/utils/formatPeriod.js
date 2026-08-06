const monthNamesFr = ['Janv', 'Févr', 'Mars', 'Avr', 'Mai', 'Juin', 'Juil', 'Août', 'Sept', 'Oct', 'Nov', 'Déc'];
const monthNamesEn = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

// Renders both the new "YYYY-MM" period format and older free-text values
// (plain years, "Present") so already-saved entries display fine either way.
export function formatPeriodLabel(value, language) {
    if (!value) return '';
    if (value === 'Present') return language === 'fr' ? 'Présent' : 'Present';
    const match = String(value).match(/^(\d{4})-(\d{2})$/);
    if (match) {
        const year = match[1];
        const monthIndex = parseInt(match[2], 10) - 1;
        const names = language === 'fr' ? monthNamesFr : monthNamesEn;
        return `${names[monthIndex]} ${year}`;
    }
    return value;
}
