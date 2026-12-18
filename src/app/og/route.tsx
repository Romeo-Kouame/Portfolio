import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ImageResponse } from 'next/og';
import { modelFor, modelSvg } from '@/components/brick/geometry';
import { HERO_SCENE } from '@/components/brick/scenes';
import { getContent } from '@/lib/content';
import { getCopy } from '@/lib/copy';
import { shortName } from '@/lib/format';
import { isLang, pick } from '@/lib/i18n';
import { SITE_HOST } from '@/lib/site';
import type { Lang } from '@/lib/types';

const BG = '#0f0f0f';
const GREEN = '#00de51';

// The site's own face, read from the repository: no request to a font service.
async function face(weight: 400 | 700): Promise<ArrayBuffer | null> {
  try {
    const file = await readFile(join(process.cwd(), `src/app/fonts/apfel/apfel-grotezk-latin-${weight}-normal.woff`));
    return file.buffer.slice(file.byteOffset, file.byteOffset + file.byteLength) as ArrayBuffer;
  } catch {
    return null;
  }
}

// Share image: the site at night, the title in green light, the project's drawing on the right.
export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const rawLang = params.get('lang') || 'fr';
  const lang: Lang = isLang(rawLang) ? rawLang : 'fr';
  const copy = getCopy(lang);
  const content = await getContent();
  const project = content.projects.find((p) => p.slug === params.get('project'));
  // One title per page, so each shared link says where it leads.
  const pages: Record<string, string> = {
    projets: copy.projects.title,
    parcours: copy.career.title,
    'a-propos': copy.about.title,
    contact: copy.contact.title,
    cv: copy.cvPage.title,
  };
  const pageTitle = pages[params.get('page') || ''];
  const title = project ? shortName(project) : pageTitle || pick(content.header.tagline, lang);
  const line = project ? pick(project.sector, lang) || pick(project.domain, lang) : pick(content.header.title, lang);

  const [regular, bold] = await Promise.all([face(400), face(700)]);
  const fonts = [
    ...(regular ? [{ name: 'Apfel', data: regular, weight: 400 as const, style: 'normal' as const }] : []),
    ...(bold ? [{ name: 'Apfel', data: bold, weight: 700 as const, style: 'normal' as const }] : []),
  ];
  const model = `data:image/svg+xml,${encodeURIComponent(modelSvg(project ? modelFor(project.slug) : HERO_SCENE, { unit: 40, lift: 2.2, width: 460 }))}`;

  return new ImageResponse(
    <div
      style={{
        position: 'relative',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        width: '100%',
        height: '100%',
        padding: '56px 64px',
        backgroundColor: BG,
        backgroundImage:
          'radial-gradient(circle at 12% 110%, rgba(0,222,81,0.28), rgba(0,222,81,0) 46%), radial-gradient(circle at 92% 0%, rgba(255,255,255,0.07), rgba(255,255,255,0) 40%)',
        color: '#f5f5f5',
        fontFamily: 'Apfel',
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={model} width={460} alt="" style={{ position: 'absolute', right: 56, top: 92 }} />
      <div style={{ display: 'flex', alignItems: 'center', gap: 14, fontSize: 26, color: '#a3a3a3' }}>
        <div style={{ display: 'flex', width: 14, height: 14, borderRadius: 7, background: GREEN }} />
        {content.header.name}
      </div>
      <div
        style={{
          display: 'flex',
          maxWidth: 640,
          fontSize: title.length > 40 ? 62 : 84,
          fontWeight: 400,
          lineHeight: 1,
          letterSpacing: -3,
        }}
      >
        {title}
      </div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', fontSize: 26, color: '#a3a3a3', maxWidth: 640 }}>{line}</div>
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
    </div>,
    { width: 1200, height: 630, fonts: fonts.length ? fonts : undefined, headers: { 'Cache-Control': 'public, max-age=86400, s-maxage=86400' } },
  );
}
