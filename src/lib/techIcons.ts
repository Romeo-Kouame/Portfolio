// Brand marks of the technologies, from Simple Icons (CC0, cdn.simpleicons.org).
// Marks whose brand colour is black or near-black are asked for in light grey,
// so they read on the dark tiles where they are shown.

const LIGHT = 'e6e6e6';

const ICONS: Record<string, [slug: string, color?: string]> = {
  laravel: ['laravel'],
  php: ['php'],
  django: ['django', LIGHT],
  'django rest framework': ['django', LIGHT],
  python: ['python'],
  react: ['react'],
  angular: ['angular', LIGHT],
  javascript: ['javascript'],
  typescript: ['typescript'],
  mysql: ['mysql'],
  postgresql: ['postgresql'],
  git: ['git'],
  'tailwind css': ['tailwindcss'],
  render: ['render', LIGHT],
  'node.js': ['nodedotjs'],
  'next.js': ['nextdotjs', LIGHT],
  flask: ['flask', LIGHT],
  sqlite: ['sqlite'],
  mongodb: ['mongodb'],
  docker: ['docker'],
  html: ['html5'],
  css: ['css'],
  bootstrap: ['bootstrap'],
  'bootstrap studio': ['bootstrap'],
  vercel: ['vercel', LIGHT],
  jwt: ['jsonwebtokens', LIGHT],
  openapi: ['openapiinitiative'],
  'github actions': ['githubactions'],
  github: ['github', LIGHT],
  figma: ['figma'],
};

/**
 * The address of a technology's mark. Known names use the colours above (an
 * icon saved in the admin may be black, unreadable on a dark tile); others
 * fall back to the saved icon, or to none.
 */
export function techIcon(name: string, own?: string): string | undefined {
  const found = ICONS[name.trim().toLowerCase()];
  if (!found) return own || undefined;
  const [slug, color] = found;
  return `https://cdn.simpleicons.org/${slug}${color ? `/${color}` : ''}`;
}
