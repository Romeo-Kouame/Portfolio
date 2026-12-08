// Matching between a project's technology tags and the skills of the stack.

function tokens(text: string): string[] {
  return text
    .toLowerCase()
    .split(/[^a-z0-9+#]+/)
    .filter(Boolean);
}

// A tag matches a skill when it starts with the skill's words
// ("React JS" counts for React, "GitHub Actions" not for Git).
function matches(tag: string, skill: string): boolean {
  const t = tokens(tag);
  const k = tokens(skill);
  return k.length > 0 && k.every((word, i) => t[i] === word);
}

// A language is used wherever one of its frameworks is.
const FAMILY: Record<string, string[]> = {
  python: ['django', 'flask', 'fastapi'],
  php: ['laravel', 'symfony'],
  javascript: ['react', 'next js', 'angular', 'node js', 'vue', 'express'],
  typescript: ['angular'],
};

export function usesSkill(tags: string[] | undefined, skillName: string): boolean {
  const own = tokens(skillName).join(' ');
  const names = [skillName, ...(FAMILY[own] || [])];
  return (tags || []).some((tag) => names.some((name) => matches(tag, name)));
}

/** Tags in a stable, deduplicated list, for filters. */
export function allTags(lists: (string[] | undefined)[]): string[] {
  const seen = new Map<string, string>();
  for (const list of lists) for (const tag of list || []) if (!seen.has(tag.toLowerCase())) seen.set(tag.toLowerCase(), tag);
  return [...seen.values()];
}

// One name per technology, whatever was typed in the admin.
const ALIASES: Record<string, string> = {
  'react js': 'React',
  reactjs: 'React',
  'react.js': 'React',
  'render.com': 'Render',
  node: 'Node.js',
  nodejs: 'Node.js',
  'node js': 'Node.js',
  'next js': 'Next.js',
  nextjs: 'Next.js',
  postgres: 'PostgreSQL',
  postgresql: 'PostgreSQL',
  tailwind: 'Tailwind CSS',
  tailwindcss: 'Tailwind CSS',
  drf: 'Django REST Framework',
};

export function normalizeTag(tag: string): string {
  const clean = tag.trim();
  return ALIASES[clean.toLowerCase()] || clean;
}

export function normalizeTags(tags: string[] | undefined): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const tag of tags || []) {
    if (typeof tag !== 'string' || !tag.trim()) continue;
    const name = normalizeTag(tag);
    if (seen.has(name.toLowerCase())) continue;
    seen.add(name.toLowerCase());
    out.push(name);
  }
  return out;
}
