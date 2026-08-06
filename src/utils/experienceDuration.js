// Parses both the new "YYYY-MM" period format and older free-text values
// (plain years like "2022", "Present") so already-saved experience entries
// keep working until they're re-edited via the admin.
function parsePeriodDate(value, { isEnd } = {}) {
    if (!value) return null;
    if (value === 'Present') return new Date();
    const monthMatch = String(value).match(/^(\d{4})-(\d{2})$/);
    if (monthMatch) {
        return new Date(parseInt(monthMatch[1], 10), parseInt(monthMatch[2], 10) - 1, 1);
    }
    const yearMatch = String(value).match(/\d{4}/);
    if (yearMatch) {
        const year = parseInt(yearMatch[0], 10);
        return new Date(year, isEnd ? 11 : 0, 1);
    }
    return null;
}

function monthsBetween(start, end) {
    if (!start || !end) return 0;
    return Math.max(0, (end.getFullYear() - start.getFullYear()) * 12 + (end.getMonth() - start.getMonth()) + 1);
}

// Sums the duration (in months) of every experience entry, then converts the
// total to years + months — computed from the data, never entered by hand.
export function computeYearsOfExperience(experiences) {
    let totalMonths = 0;
    for (const exp of experiences || []) {
        const start = parsePeriodDate(exp.startYear);
        const end = exp.endYear === 'Present' ? new Date() : parsePeriodDate(exp.endYear, { isEnd: true });
        totalMonths += monthsBetween(start, end);
    }
    if (totalMonths === 0) return null;
    return {
        years: Math.floor(totalMonths / 12),
        months: totalMonths % 12,
        totalMonths,
    };
}

// Renders a { years, months } duration as "2 ans et 7 mois" / "2 years 7 months".
export function formatDuration({ years, months }, language) {
    const parts = [];
    if (years > 0) {
        parts.push(language === 'fr' ? `${years} an${years > 1 ? 's' : ''}` : `${years} year${years !== 1 ? 's' : ''}`);
    }
    if (months > 0) {
        parts.push(language === 'fr' ? `${months} mois` : `${months} month${months !== 1 ? 's' : ''}`);
    }
    if (parts.length === 0) return language === 'fr' ? '< 1 mois' : '< 1 month';
    return parts.join(language === 'fr' ? ' et ' : ' ');
}
