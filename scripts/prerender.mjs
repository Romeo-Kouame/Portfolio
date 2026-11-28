// After `vite build`: one HTML file per public page, each with its own title,
// description and share image, so search engines and link previews (LinkedIn,
// WhatsApp) see the page without running JavaScript. The app still boots the
// same way from every file. Project share images are drawn here (1200x630).
//
// Content comes from the database when DATABASE_URL is set at build time,
// otherwise from the bundled fallback in src/data.
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Resvg } from '@resvg/resvg-js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const out = path.join(root, 'build');
const SITE = 'https://romeo-kouame.vercel.app';
const FONTS = [path.join(root, 'scripts/og/Archivo-400.ttf'), path.join(root, 'scripts/og/Archivo-800.ttf')];

// Data modules are plain ESM; asset imports (PDF, photo) are stubbed out.
async function loadPlain(file, stubs = '') {
    const source = await fs.readFile(path.join(root, file), 'utf8');
    const code = stubs + source.replace(/^import .*$/gm, '');
    return import(`data:text/javascript,${encodeURIComponent(code)}`);
}

async function fromDatabase() {
    const url = process.env.DATABASE_URL || process.env.POSTGRES_URL;
    if (!url) return null;
    try {
        const { neon } = await import('@neondatabase/serverless');
        const sql = neon(url);
        const rows = await sql`SELECT section_key, data FROM content_sections WHERE section_key IN ('header', 'projects', 'contactInfo')`;
        return Object.fromEntries(rows.map((r) => [r.section_key, r.data]));
    } catch (err) {
        console.warn(`prerender: database unreachable (${err.message}), using bundled content`);
        return null;
    }
}

async function loadContent() {
    const { headerData } = await loadPlain('src/data/headerData.js', "const resume = ''; const profilImage = '';\n");
    const { projectsData } = await loadPlain('src/data/projectsData.js', "const aukazLogo = '';\n");
    const { socialsData } = await loadPlain('src/data/socialsData.js');
    const { contactsData } = await loadPlain('src/data/contactsData.js');
    const db = (await fromDatabase()) || {};
    return {
        header: { ...headerData, ...(db.header || {}) },
        projects: Array.isArray(db.projects) ? db.projects : projectsData,
        contact: { ...contactsData, ...socialsData, ...(db.contactInfo || {}) },
    };
}

const fr = (value) => (!value ? '' : typeof value === 'string' ? value : value.fr || value.en || '');
const esc = (text) =>
    String(text || '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');

// Greedy wrap by character count (grotesque capitals, about 0.62em each).
function wrap(text, max) {
    const lines = [];
    let line = '';
    String(text || '')
        .split(/\s+/)
        .filter(Boolean)
        .forEach((word) => {
            if ((line + ' ' + word).trim().length > max && line) {
                lines.push(line);
                line = word;
            } else {
                line = (line + ' ' + word).trim();
            }
        });
    if (line) lines.push(line);
    return lines;
}

// The share image, as a poster of the series: paper, ink, one signal red,
// the name in heavy grotesque capitals, a geometry of arc and bars.
function shareSvg({ title, subtitle, proof, name }) {
    const titleLines = wrap(String(title).toUpperCase(), 16).slice(0, 3);
    const subLines = wrap(subtitle, 40).slice(0, 2);
    // Sized so the longest line stays left of the rule (660 px, ~0.66em per capital).
    const longest = Math.max(...titleLines.map((line) => line.length));
    const titleSize = Math.min(titleLines.length > 2 ? 72 : titleLines.length > 1 ? 86 : 104, Math.floor(660 / (longest * 0.66)));
    let y = 120 + titleSize * 0.82;
    const text = [];
    titleLines.forEach((line) => {
        text.push(`<text x="64" y="${y}" font-family="Archivo" font-weight="800" font-size="${titleSize}" letter-spacing="-2" fill="#0a0a0a">${esc(line)}</text>`);
        y += titleSize * 0.92;
    });
    y += 22;
    subLines.forEach((line) => {
        text.push(`<text x="64" y="${y}" font-family="Archivo" font-weight="400" font-size="32" fill="#5a5a5a">${esc(line)}</text>`);
        y += 42;
    });
    if (proof) text.push(`<text x="64" y="${y + 22}" font-family="Archivo" font-weight="800" font-size="30" letter-spacing="1" fill="#c8050f">${esc(String(proof).toUpperCase())}</text>`);
    return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="#f2f2f0"/>
  <line x1="760" y1="40" x2="760" y2="530" stroke="#0a0a0a" stroke-width="2"/>
  <path d="M800 300 A160 160 0 0 1 1120 300 Z" fill="#e30613"/>
  <rect x="800" y="330" width="320" height="22" fill="#0a0a0a"/>
  <rect x="800" y="370" width="320" height="22" fill="#0a0a0a"/>
  <rect x="800" y="410" width="320" height="22" fill="#0a0a0a"/>
  <rect x="800" y="450" width="320" height="22" fill="#0a0a0a"/>
  <text x="64" y="76" font-family="Archivo" font-weight="800" font-size="22" letter-spacing="3" fill="#0a0a0a">PORTFOLIO</text>
  ${text.join('\n  ')}
  <line x1="40" y1="550" x2="1160" y2="550" stroke="#0a0a0a" stroke-width="2"/>
  <text x="64" y="598" font-family="Archivo" font-weight="800" font-size="26" letter-spacing="1" fill="#0a0a0a">${esc(String(name).toUpperCase())}</text>
  <text x="1136" y="598" text-anchor="end" font-family="Archivo" font-weight="400" font-size="24" fill="#5a5a5a">romeo-kouame.vercel.app</text>
</svg>`;
}

async function writeShareImage(file, data) {
    const png = new Resvg(shareSvg(data), {
        font: { fontFiles: FONTS, loadSystemFonts: false, defaultFontFamily: 'Archivo' },
    })
        .render()
        .asPng();
    await fs.mkdir(path.dirname(file), { recursive: true });
    await fs.writeFile(file, png);
}

function setMeta(html, { title, description, url, image, jsonLd }) {
    const swap = (re, value) => {
        if (!re.test(html)) return;
        html = html.replace(re, (m, a, b) => `${a}${esc(value)}${b}`);
    };
    swap(/(<title>)[^<]*(<\/title>)/, title);
    swap(/(<meta name="description" content=")[^"]*(")/, description);
    swap(/(<meta property="og:title" content=")[^"]*(")/, title);
    swap(/(<meta property="og:description" content=")[^"]*(")/, description);
    swap(/(<meta property="og:url" content=")[^"]*(")/, url);
    swap(/(<meta property="og:image" content=")[^"]*(")/, image);
    swap(/(<meta property="og:image:alt" content=")[^"]*(")/, title);
    swap(/(<meta itemprop="name" content=")[^"]*(")/, title);
    swap(/(<meta itemprop="description" content=")[^"]*(")/, description);
    swap(/(<meta name="twitter:title" content=")[^"]*(")/, title);
    swap(/(<meta name="twitter:description" content=")[^"]*(")/, description);
    swap(/(<meta name="twitter:image" content=")[^"]*(")/, image);
    html = html.replace('</head>', `    <link rel="canonical" href="${esc(url)}" />\n${jsonLd ? `    <script type="application/ld+json">${jsonLd}</script>\n` : ''}  </head>`);
    return html;
}

async function main() {
    const template = await fs.readFile(path.join(out, 'index.html'), 'utf8');
    // Same slugs as the site: the module is shared.
    const { withSlugs, shortName } = await loadPlain('src/components/Site/slug.js');
    const { header, projects, contact } = await loadContent();
    const name = header.name || 'Adjoussou Roméo Kouamé';
    const role = fr(header.title);
    const tagline = fr(header.tagline);

    // Who he is, for search engines: name, role, where, and his profiles.
    const person = JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'Person',
        name,
        jobTitle: role,
        description: fr(header.description),
        url: SITE,
        address: { '@type': 'PostalAddress', addressLocality: 'Abidjan', addressCountry: 'CI' },
        sameAs: [contact.linkedIn, contact.github].filter(Boolean),
    }).replace(/</g, '\\u003c');

    await writeShareImage(path.join(out, 'og-image.png'), { title: tagline || name, subtitle: role, proof: '', name });

    const intro = `${name}, ${role}.`;
    const pages = [
        { route: '/', file: 'index.html', title: `${name} — Portfolio`, description: fr(header.description) || intro, jsonLd: person },
        { route: '/projets', file: 'projets.html', title: `Projets — ${name}`, description: `Études de cas de ${name} : du besoin métier au code livré.` },
        { route: '/parcours', file: 'parcours.html', title: `Parcours — ${name}`, description: `Expériences, formation et stack technique de ${name}.` },
        { route: '/contact', file: 'contact.html', title: `Contact — ${name}`, description: `Écrire à ${name} : poste, mission ou question sur un projet.` },
        { route: '/cv', file: 'cv.html', title: `Curriculum vitae — ${name}`, description: `CV de ${name}, ${role}.` },
    ];

    const staticPages = pages.length;
    for (const project of withSlugs(projects)) {
        const title = shortName(project);
        const subtitle = String(project.projectName || '').split(' — ').slice(1).join(' — ') || fr(project.domain);
        const image = `og/${project.slug}.png`;
        await writeShareImage(path.join(out, image), { title, subtitle, proof: fr(project.proof), name });
        pages.push({
            route: `/projets/${project.slug}`,
            file: `projets/${project.slug}.html`,
            title: `${title} — ${name}`,
            description: fr(project.projectDesc) || `${title} : étude de cas.`,
            image: `${SITE}/${image}`,
        });
    }

    for (const page of pages) {
        const html = setMeta(template, {
            title: page.title,
            description: page.description,
            url: `${SITE}${page.route === '/' ? '/' : page.route}`,
            image: page.image || `${SITE}/og-image.png`,
            jsonLd: page.jsonLd,
        });
        const file = path.join(out, page.file);
        await fs.mkdir(path.dirname(file), { recursive: true });
        await fs.writeFile(file, html);
    }
    console.log(`prerender: ${pages.length} pages, ${pages.length - staticPages + 1} share images`);
}

main().catch((err) => {
    console.error(err);
    process.exit(1);
});
