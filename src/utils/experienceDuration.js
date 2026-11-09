// Supports exact month periods (YYYY-MM), year-only legacy entries (YYYY),
// and ongoing roles. Year-only ranges span the calendar year shown.
function monthIndex(value, { isEnd = false } = {}) {
    if (!value) return null;
    if (value === 'Present') {
        const now = new Date();
        return now.getFullYear() * 12 + now.getMonth();
    }

    const monthMatch = String(value).match(/^(\d{4})-(\d{2})$/);
    if (monthMatch) {
        const month = parseInt(monthMatch[2], 10);
        if (month < 1 || month > 12) return null;
        return parseInt(monthMatch[1], 10) * 12 + month - 1;
    }

    const yearMatch = String(value).match(/^(\d{4})$/);
    if (yearMatch) {
        return parseInt(yearMatch[1], 10) * 12 + (isEnd ? 11 : 0);
    }

    return null;
}

// Counts distinct calendar months, merging overlapping jobs and internships
// so concurrent roles never inflate the experience figure.
export function computeYearsOfExperience(experiences) {
    const ranges = (experiences || [])
        .map((experience) => {
            const start = monthIndex(experience.startYear);
            const end = monthIndex(experience.endYear, { isEnd: true });
            return start !== null && end !== null && end >= start ? [start, end] : null;
        })
        .filter(Boolean)
        .sort((a, b) => a[0] - b[0]);

    if (ranges.length === 0) return null;

    let totalMonths = 0;
    let [rangeStart, rangeEnd] = ranges[0];

    for (const [start, end] of ranges.slice(1)) {
        if (start <= rangeEnd + 1) {
            rangeEnd = Math.max(rangeEnd, end);
        } else {
            totalMonths += rangeEnd - rangeStart + 1;
            rangeStart = start;
            rangeEnd = end;
        }
    }
    totalMonths += rangeEnd - rangeStart + 1;

    return {
        years: Math.floor(totalMonths / 12),
        months: totalMonths % 12,
        totalMonths,
    };
}

// Displays only whole years because some saved experience dates contain no month.
export function formatDuration({ years }, language) {
    if (years > 0) {
        return language === 'fr'
            ? `${years} an${years > 1 ? 's' : ''}`
            : `${years} year${years !== 1 ? 's' : ''}`;
    }
    return language === 'fr' ? 'Moins d’un an' : 'Less than a year';
}
