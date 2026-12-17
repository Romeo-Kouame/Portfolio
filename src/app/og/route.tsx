import { ImageResponse } from 'next/og';
import { LANDMARKS } from '@/components/sky/Skyline';
import { getContent } from '@/lib/content';
import { getCopy } from '@/lib/copy';
import { parseFigures, shortName } from '@/lib/format';
import { isLang, pick } from '@/lib/i18n';
import { SITE_HOST } from '@/lib/site';
import type { Lang } from '@/lib/types';
import { loadGoogleFont } from '@/server/ogFont';

// Share image: the page's title in the evening sky, over the Plateau.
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
  const figures = project ? parseFigures(project.figures, lang).slice(0, 3) : [];

  const text = `${content.header.name}${title}${line}${figures.map((f) => f.value + f.label).join('')}${SITE_HOST}`;
  const [bold, regular] = await Promise.all([loadGoogleFont('Mona Sans', 700, 125, text), loadGoogleFont('Mona Sans', 500, 100, text)]);
  const fonts = [
    ...(bold ? [{ name: 'Mona', data: bold, weight: 700 as const, style: 'normal' as const }] : []),
    ...(regular ? [{ name: 'Mona', data: regular, weight: 500 as const, style: 'normal' as const }] : []),
  ];
  const city = `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 320"><path fill="#141a26" d="${LANDMARKS}"/></svg>`)}`;

  return new ImageResponse(
    <div
      style={{
        position: 'relative',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        width: '100%',
        height: '100%',
        background: 'linear-gradient(to top, #ffd9a6 12%, #f6b582 52%, #ee9f75)',
        color: '#141a26',
        fontFamily: 'Mona',
      }}
    >
      <div
        style={{
          position: 'absolute',
          left: 790,
          top: 150,
          width: 300,
          height: 300,
          borderRadius: 150,
          background: 'linear-gradient(to bottom, #ff5a2a 35%, #ff9a6a)',
        }}
      />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={city} width={1200} height={240} alt="" style={{ position: 'absolute', left: 0, top: 284 }} />
      <div
        style={{
          display: 'flex',
          padding: '56px 64px',
          fontSize: title.length > 40 ? 76 : 100,
          fontWeight: 700,
          lineHeight: 0.95,
          letterSpacing: -4,
          maxWidth: 1020,
        }}
      >
        {title}
      </div>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          height: 108,
          padding: '0 64px 12px',
          background: '#141a26',
          color: '#fbe9d7',
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={{ fontSize: 30, fontWeight: 700, letterSpacing: -1 }}>{content.header.name}</div>
          <div style={{ marginTop: 4, fontSize: 21, color: '#b6c2d1' }}>{line}</div>
        </div>
        <div style={{ fontSize: 22, color: '#ff9d78' }}>{figures.length ? figures.map((f) => `${f.value} ${f.label}`).slice(0, 1) : SITE_HOST}</div>
      </div>
    </div>,
    { width: 1200, height: 630, fonts: fonts.length ? fonts : undefined, headers: { 'Cache-Control': 'public, max-age=86400, s-maxage=86400' } },
  );
}
