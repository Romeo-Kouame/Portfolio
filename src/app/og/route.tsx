import { ImageResponse } from 'next/og';
import { modelFor, modelSvg } from '@/components/brick/geometry';
import { HERO_SCENE } from '@/components/brick/scenes';
import { getContent } from '@/lib/content';
import { getCopy } from '@/lib/copy';
import { shortName } from '@/lib/format';
import { isLang, pick } from '@/lib/i18n';
import { SITE_HOST } from '@/lib/site';
import type { Lang } from '@/lib/types';
import { loadGoogleFont } from '@/server/ogFont';

const INK = '#111111';
const SKY = '#aee1ff';

// Sky-blue sheet with its stud grid, as on the site.
const STUDS = `data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630"><defs><pattern id="s" width="24" height="24" patternUnits="userSpaceOnUse"><circle cx="12" cy="12" r="2" fill="#8fcbef"/></pattern></defs><rect width="1200" height="630" fill="${SKY}"/><rect width="1200" height="630" fill="url(#s)"/></svg>`,
)}`;

// Share image: a page of the build-instruction book, the new piece above its seat.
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

  const text = `${content.header.name}${title}${line}${SITE_HOST}1`;
  const [black, bold] = await Promise.all([loadGoogleFont('Archivo', 900, 110, text), loadGoogleFont('Archivo', 600, 100, text)]);
  const fonts = [
    ...(black ? [{ name: 'Archivo', data: black, weight: 900 as const, style: 'normal' as const }] : []),
    ...(bold ? [{ name: 'Archivo', data: bold, weight: 600 as const, style: 'normal' as const }] : []),
  ];
  const model = `data:image/svg+xml,${encodeURIComponent(modelSvg(project ? modelFor(project.slug) : HERO_SCENE, { unit: 40, lift: 2.2, width: 480 }))}`;

  return new ImageResponse(
    <div
      style={{
        position: 'relative',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        width: '100%',
        height: '100%',
        backgroundColor: SKY,
        backgroundImage: `url("${STUDS}")`,
        color: INK,
        fontFamily: 'Archivo',
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={model} width={480} alt="" style={{ position: 'absolute', right: 56, top: 64 }} />
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 28, padding: '48px 64px 0' }}>
        <div style={{ display: 'flex', fontSize: 190, fontWeight: 900, lineHeight: 0.78, letterSpacing: -10 }}>1</div>
        <div
          style={{
            display: 'flex',
            maxWidth: 560,
            marginTop: 6,
            fontSize: title.length > 40 ? 58 : 76,
            fontWeight: 900,
            lineHeight: 0.98,
            letterSpacing: -3,
          }}
        >
          {title}
        </div>
      </div>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          height: 112,
          padding: '0 64px',
          borderTop: `4px solid ${INK}`,
          background: '#ffffff',
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={{ fontSize: 32, fontWeight: 900, letterSpacing: -1 }}>{content.header.name}</div>
          <div style={{ marginTop: 4, fontSize: 22, fontWeight: 600, color: '#4a5560' }}>{line}</div>
        </div>
        <div
          style={{
            display: 'flex',
            padding: '10px 18px',
            border: `3px solid ${INK}`,
            borderRadius: 10,
            background: '#d32f2f',
            color: '#ffffff',
            fontSize: 22,
            fontWeight: 600,
          }}
        >
          {SITE_HOST}
        </div>
      </div>
    </div>,
    { width: 1200, height: 630, fonts: fonts.length ? fonts : undefined, headers: { 'Cache-Control': 'public, max-age=86400, s-maxage=86400' } },
  );
}
