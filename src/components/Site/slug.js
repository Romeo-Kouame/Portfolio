// Project addresses, shared by the site and the build script (no React here).

// "Polo ESATIC — API de vente…" -> "polo-esatic". Accents stripped so the
// address reads the same in any keyboard layout.
export function slugify(text) {
    return String(text || '')
        .split(' — ')[0]
        .normalize('NFD')
        .replace(/[̀-ͯ]/g, '')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');
}

export function shortName(project) {
    return String(project.projectName || '').split(' — ')[0];
}

// Each project with its unique slug (a repeated name gets its id appended).
export function withSlugs(list) {
    const used = new Set();
    return (Array.isArray(list) ? list : []).map((project) => {
        let slug = slugify(project.projectName) || `projet-${project.id}`;
        if (used.has(slug)) slug = `${slug}-${project.id}`;
        used.add(slug);
        return { ...project, slug };
    });
}
