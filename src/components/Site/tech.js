// Matching between a project's technology tags and the skills of the stack.
// Shared by the stack (project counts), the project filters and the tags.

// "Node.js" -> ["node", "js"]; "Django REST Framework" -> ["django", "rest", "framework"]
function tokens(text) {
    return String(text || '')
        .toLowerCase()
        .split(/[^a-z0-9+#]+/)
        .filter(Boolean);
}

// A tag matches a skill when it starts with the skill's words
// ("React JS" counts for React, "GitHub Actions" not for Git).
function matches(tag, skill) {
    const t = tokens(tag);
    const k = tokens(skill);
    return k.length > 0 && k.every((word, i) => t[i] === word);
}

// A language is used wherever one of its frameworks is: a Django project is a
// Python project, a Laravel project a PHP one, a React project a JavaScript one.
const FAMILY = {
    python: ['django', 'flask', 'fastapi'],
    php: ['laravel', 'symfony'],
    javascript: ['react', 'next js', 'angular', 'node js', 'vue', 'express'],
    typescript: ['angular'],
};

export function usesSkill(tags, skillName) {
    const own = tokens(skillName).join(' ');
    const names = [skillName, ...(FAMILY[own] || [])];
    return (Array.isArray(tags) ? tags : []).some((tag) => names.some((name) => matches(tag, name)));
}

// The stack category of one tag (backend, frontend, database, devops...),
// or 'other' when no skill of the stack describes it.
export function techCategory(tag, skills) {
    const skill = (skills || []).find((s) => matches(tag, s.name));
    return (skill && skill.category) || 'other';
}
