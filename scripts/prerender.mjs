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
const FONTS = [path.join(root, 'scripts/og/Jost-300.ttf'), path.join(root, 'scripts/og/Jost-500.ttf')];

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
    const { projectsData } = await loadPlain('src/data/projectsData.js');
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

// Greedy wrap by character count: Jost is narrow, ~0.5em per character.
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

// The share image: night water, one wake of light, the words in Jost.
function shareSvg({ title, subtitle, proof, name }) {
    const titleLines = wrap(title, 28).slice(0, 2);
    const subLines = wrap(subtitle, 52).slice(0, 2);
    const titleSize = titleLines.length > 1 ? 76 : 92;
    let y = 210;
    const text = [];
    titleLines.forEach((line) => {
        text.push(`<text x="80" y="${y}" font-family="Jost" font-weight="300" font-size="${titleSize}" fill="#eaf6ff">${esc(line)}</text>`);
        y += titleSize * 1.05;
    });
    y += 18;
    subLines.forEach((line) => {
        text.push(`<text x="80" y="${y}" font-family="Jost" font-weight="300" font-size="36" fill="#93acc2">${esc(line)}</text>`);
        y += 46;
    });
    if (proof) text.push(`<text x="80" y="${y + 26}" font-family="Jost" font-weight="500" font-size="32" fill="#8c9bff">${esc(proof)}</text>`);
    return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <linearGradient id="surface" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#0a1422"/><stop offset="1" stop-color="#03060b"/>
    </linearGradient>
    <linearGradient id="wake" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#1fb8ff" stop-opacity="0"/><stop offset="0.7" stop-color="#1fb8ff"/><stop offset="1" stop-color="#eaf6ff"/>
    </linearGradient>
    <filter id="glow" x="-20%" y="-200%" width="140%" height="500%"><feGaussianBlur stdDeviation="6"/></filter>
  </defs>
  <rect width="1200" height="630" fill="url(#surface)"/>
  <path d="M40 560 C 300 500, 520 520, 760 548 S 1060 560, 1150 506" fill="none" stroke="url(#wake)" stroke-width="5" filter="url(#glow)" opacity="0.8"/>
  <path d="M40 560 C 300 500, 520 520, 760 548 S 1060 560, 1150 506" fill="none" stroke="url(#wake)" stroke-width="1.6"/>
  <circle cx="1150" cy="506" r="7" fill="#eaf6ff"/>
  ${text.join('\n  ')}
  <text x="80" y="600" font-family="Jost" font-weight="500" font-size="26" fill="#eaf6ff">${esc(name)}</text>
  <text x="1120" y="600" text-anchor="end" font-family="Jost" font-weight="300" font-size="24" fill="#93acc2">romeo-kouame.vercel.app</text>
</svg>`;
}

async function writeShareImage(file, data) {
    const png = new Resvg(shareSvg(data), {
        font: { fontFiles: FONTS, loadSystemFonts: false, defaultFontFamily: 'Jost' },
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
    const { withSlugs, shortName } = await loadPlain('src/components/Lagune/site/slug.js');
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
