// Opens every external link of the published site and lists the ones that no
// longer answer. Used by the monthly GitHub Action; by hand: `npm run links`.
import { appendFileSync } from 'node:fs';

const SITE = (process.env.NEXT_PUBLIC_SITE_URL || 'https://romeo-kouame.vercel.app').replace(/\/$/, '');
// These refuse automated visits whatever the page: an answer from them says nothing.
const CLOSED = /(^|\.)(linkedin\.com|facebook\.com|instagram\.com|wa\.me|x\.com|twitter\.com)$/;

const get = (url: string) => fetch(url, { signal: AbortSignal.timeout(15_000), headers: { 'User-Agent': 'Mozilla/5.0 (link check)' } });

const sitemap = await (await get(`${SITE}/sitemap.xml`)).text();
const pages = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]).filter((url) => !url.startsWith(`${SITE}/en`));
if (pages.length === 0) throw new Error(`Aucune page dans ${SITE}/sitemap.xml`);

const found = new Map<string, string>();
for (const page of pages) {
  const html = await (await get(page)).text();
  for (const [, href] of html.matchAll(/<a [^>]*href="(https?:\/\/[^"]+)"/g)) {
    const url = href.replaceAll('&amp;', '&');
    if (!url.startsWith(SITE) && !CLOSED.test(new URL(url).hostname) && !found.has(url)) found.set(url, page);
  }
}

const broken: string[] = [];
for (const [url, page] of found) {
  try {
    const { status } = await get(url);
    // 401, 403 and 429 mean someone is home, only not for robots.
    if (status >= 400 && ![401, 403, 429].includes(status)) broken.push(`${url} (réponse ${status}), sur ${page}`);
  } catch {
    broken.push(`${url} (pas de réponse), sur ${page}`);
  }
}

console.log(`${found.size} lien(s) vérifiés, ${broken.length} en panne.`);
broken.forEach((line) => console.log(`- ${line}`));
if (process.env.GITHUB_OUTPUT && broken.length > 0) appendFileSync(process.env.GITHUB_OUTPUT, `broken=${JSON.stringify(broken)}\n`);
