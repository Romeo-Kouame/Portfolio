import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ImageResponse } from 'next/og';
import sharp from 'sharp';
import { modelFor, modelSvg } from '@/components/brick/geometry';
import { getContent } from '@/lib/content';
import { getCopy } from '@/lib/copy';
import { shortName } from '@/lib/format';
import { coverImage } from '@/lib/gallery';
import { isLang, pick } from '@/lib/i18n';
import { canOptimize } from '@/lib/image';
import { SITE_HOST } from '@/lib/site';
import type { Lang } from '@/lib/types';

const BG = '#0f0f0f';
const GREEN = '#00de51';
const SOFT = '#a3a3a3';
const CACHE = 'public, max-age=86400, s-maxage=86400';

// The site's own face, read from the repository: no request to a font service.
async function face(weight: 400 | 700): Promise<ArrayBuffer | null> {
  try {
    const file = await readFile(join(process.cwd(), `src/app/fonts/apfel/apfel-grotezk-latin-${weight}-normal.woff`));
    return file.buffer.slice(file.byteOffset, file.byteOffset + file.byteLength) as ArrayBuffer;
  } catch {
    return null;
  }
}

// A picture as a data URL, resized by the site's image service when it can be, so a large
// upload does not slow the render. Null when it cannot be read: the image then goes without it.
async function picture(url: string | undefined, origin: string, width: number): Promise<string | null> {
  if (!url) return null;
  const sources = canOptimize(url) ? [`/_next/image?url=${encodeURIComponent(url)}&w=${width}&q=80`, url] : [url];
  for (const source of sources) {
    try {
      const response = await fetch(new URL(source, origin), {
        headers: { accept: 'image/jpeg,image/png' },
        signal: AbortSignal.timeout(5000),
      });
      const type = response.headers.get('content-type') || '';
      if (!response.ok || !/^image\/(jpeg|png)/.test(type)) continue;
      const data = Buffer.from(await response.arrayBuffer());
      if (data.byteLength > 4_000_000) continue;
      return `data:${type.split(';')[0]};base64,${data.toString('base64')}`;
    } catch {
      // Try the next source.
    }
  }
  return null;
}

// Share image, as a link preview shows it: the name or the page in large type on the left,
// the portrait on the right, or the project's screen for a case study.
export async function GET(request: Request) {
  const url = new URL(request.url);
  const params = url.searchParams;
  const rawLang = params.get('lang') || 'fr';
  const lang: Lang = isLang(rawLang) ? rawLang : 'fr';
  const copy = getCopy(lang);
  const content = await getContent();
  const { header } = content;
  const project = content.projects.find((p) => p.slug === params.get('project'));
  // One title per page, so each shared link says where it leads.
  const pages: Record<string, string> = {
    projets: copy.projects.title,
    methode: copy.methodPage.title,
    parcours: copy.career.title,
    'a-propos': copy.about.title,
    contact: copy.contact.title,
    cv: copy.cvPage.title,
    outils: copy.uses.title,
    accessibilite: copy.accessibility.title,
    confidentialite: copy.privacyPage.title,
  };
  const pageTitle = pages[params.get('page') || ''];
  const home = !project && !pageTitle;
  const title = project ? shortName(project) : pageTitle || header.name;
  const line = project ? pick(project.sector, lang) || pick(project.domain, lang) : pick(header.title, lang);
  const busy = header.availabilityStatus === 'busy';

  const cover = project ? coverImage(project, lang) : null;
  const [regular, bold, photo, shot] = await Promise.all([
    face(400),
    face(700),
    project ? null : picture(header.photoUrl, url.origin, 640),
    cover ? picture(cover.url, url.origin, 1080) : null,
  ]);
  const fonts = [
    ...(regular ? [{ name: 'Apfel Grotezk', data: regular, weight: 400 as const, style: 'normal' as const }] : []),
    ...(bold ? [{ name: 'Apfel Grotezk', data: bold, weight: 700 as const, style: 'normal' as const }] : []),
  ];
  // A project without a screen keeps its drawing.
  const model = project && !shot ? `data:image/svg+xml,${encodeURIComponent(modelSvg(modelFor(project.slug), { unit: 40, lift: 2.2, width: 460 }))}` : null;
  const size = title.length > 30 ? 60 : title.length > 18 ? 72 : 88;

  const image = new ImageResponse(
    <div
      style={{
        position: 'relative',
        display: 'flex',
        width: '100%',
        height: '100%',
        padding: '56px 64px',
        backgroundColor: BG,
        backgroundImage:
          'radial-gradient(circle at 8% 115%, rgba(0,222,81,0.3), rgba(0,222,81,0) 48%), radial-gradient(circle at 78% 50%, rgba(255,255,255,0.06), rgba(255,255,255,0) 42%)',
        color: '#f5f5f5',
        fontFamily: 'Apfel Grotezk',
      }}
    >
      {/* The portrait, framed like the card on the site, with the same availability tab. */}
      {photo ? (
        <div
          style={{
            position: 'absolute',
            right: 64,
            top: 48,
            display: 'flex',
            width: 404,
            height: 534,
            borderRadius: 32,
            overflow: 'hidden',
            border: '1px solid rgba(255,255,255,0.12)',
            boxShadow: '0 30px 80px rgba(0,0,0,0.55), 0 0 90px rgba(0,222,81,0.16)',
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={photo} width={404} height={534} alt="" style={{ objectFit: 'cover', objectPosition: 'center top' }} />
          <div
            style={{
              position: 'absolute',
              left: 20,
              bottom: 20,
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              padding: '10px 18px',
              borderRadius: 999,
              background: 'rgba(15,15,15,0.82)',
              border: '1px solid rgba(255,255,255,0.14)',
              fontSize: 22,
              color: '#f5f5f5',
            }}
          >
            <div style={{ display: 'flex', width: 12, height: 12, borderRadius: 6, background: busy ? '#8c8c8c' : GREEN }} />
            {busy ? copy.busy : copy.available}
          </div>
        </div>
      ) : null}
      {/* The project's own screen, or its drawing when it has none. */}
      {shot ? (
        <div
          style={{
            position: 'absolute',
            right: 64,
            top: 120,
            display: 'flex',
            width: 500,
            height: 340,
            borderRadius: 24,
            overflow: 'hidden',
            border: '1px solid rgba(255,255,255,0.14)',
            boxShadow: '0 30px 80px rgba(0,0,0,0.6), 0 0 90px rgba(0,222,81,0.14)',
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={shot} width={500} height={340} alt="" style={{ objectFit: 'cover', objectPosition: 'center top' }} />
        </div>
      ) : null}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {model ? <img src={model} width={460} alt="" style={{ position: 'absolute', right: 56, top: 92 }} /> : null}

      <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', width: 620, height: '100%' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, fontSize: 26, color: SOFT }}>
          <div style={{ display: 'flex', width: 14, height: 14, borderRadius: 7, background: GREEN }} />
          {home ? pick(content.contact.address, lang) || header.name : header.name}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
          <div style={{ display: 'flex', fontSize: size, fontWeight: 400, lineHeight: 1, letterSpacing: size > 70 ? -3 : -2 }}>{title}</div>
          {line ? <div style={{ display: 'flex', fontSize: 27, lineHeight: 1.3, color: SOFT, textWrap: 'balance' }}>{line}</div> : null}
        </div>
        <div style={{ display: 'flex' }}>
          <div
            style={{
              display: 'flex',
              padding: '12px 24px',
              borderRadius: 999,
              background: GREEN,
              color: '#04140a',
              fontSize: 24,
              fontWeight: 700,
            }}
          >
            {SITE_HOST}
          </div>
        </div>
      </div>
    </div>,
    { width: 1200, height: 630, fonts: fonts.length ? fonts : undefined, headers: { 'Cache-Control': CACHE } },
  );
  // A photo makes the PNG heavy (about 460 KB), and some apps, WhatsApp first, drop a preview
  // picture that large: the same picture as a JPEG weighs a fifth of it.
  const png = Buffer.from(await image.arrayBuffer());
  try {
    const jpeg = await sharp(png).jpeg({ quality: 84, mozjpeg: true }).toBuffer();
    return new Response(new Uint8Array(jpeg), { headers: { 'Content-Type': 'image/jpeg', 'Cache-Control': CACHE } });
  } catch {
    return new Response(new Uint8Array(png), { headers: { 'Content-Type': 'image/png', 'Cache-Control': CACHE } });
  }
}
