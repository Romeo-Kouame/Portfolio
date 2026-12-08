import { ImageResponse } from 'next/og';
import { getContent, leadProject } from '@/lib/content';
import { getCopy } from '@/lib/copy';
import { parseFigures, receiptRef, shortName } from '@/lib/format';
import { isLang, pick } from '@/lib/i18n';
import { SITE_HOST } from '@/lib/site';
import type { Lang } from '@/lib/types';
import { loadGoogleFont } from '@/server/ogFont';

const C = {
  kiosk: '#0f6b4c',
  deep: '#0a4a35',
  paper: '#f6f7f4',
  ink: '#1c1a27',
  soft: '#55526a',
  stamp: '#5b35d5',
  lime: '#d8f36a',
  onKiosk: '#f3f7f1',
  onKioskSoft: '#c6e3d3',
};

// Share image: the name and promise on the counter, a project's receipt beside it.
export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const rawLang = params.get('lang') || 'fr';
  const lang: Lang = isLang(rawLang) ? rawLang : 'fr';
  const copy = getCopy(lang);
  const content = await getContent();
  const project = content.projects.find((p) => p.slug === params.get('project')) || leadProject(content);
  // One title per page, so each shared link says where it leads.
  const pages: Record<string, string> = {
    projets: copy.projects.title,
    parcours: copy.career.title,
    'a-propos': copy.about.title,
    contact: copy.contact.title,
    cv: copy.cvPage.title,
  };
  const pageTitle = pages[params.get('page') || ''];
  const title = params.get('project') && project ? shortName(project) : pageTitle || pick(content.header.tagline, lang);
  const figures = project ? parseFigures(project.figures, lang).slice(0, 3) : [];
  const status = project?.status ? copy.status[project.status] : '';
  const projectLine = project ? pick(project.domain, lang) : '';

  const text = `${content.header.name}${title}${pick(content.header.title, lang)}${project ? shortName(project) : ''}${figures.map((f) => f.value + f.label).join('')}${status}${projectLine}${SITE_HOST}PRJ-0123456789·`;
  const bold = await loadGoogleFont('Bricolage Grotesque', 800, text);
  const regular = await loadGoogleFont('Bricolage Grotesque', 500, text);
  const fonts = [
    ...(bold ? [{ name: 'Bricolage', data: bold, weight: 800 as const, style: 'normal' as const }] : []),
    ...(regular ? [{ name: 'Bricolage', data: regular, weight: 500 as const, style: 'normal' as const }] : []),
  ];

  return new ImageResponse(
    <div
      style={{ display: 'flex', width: '100%', height: '100%', background: C.kiosk, color: C.onKiosk, fontFamily: 'Bricolage', padding: '64px 72px', gap: 56 }}
    >
      <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', flex: 1 }}>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={{ fontSize: 30, fontWeight: 500, color: C.onKioskSoft }}>{content.header.name}</div>
          <div style={{ marginTop: 28, fontSize: title.length > 40 ? 64 : 76, fontWeight: 800, lineHeight: 1, letterSpacing: -2.5 }}>{title}</div>
          <div style={{ marginTop: 26, fontSize: 28, fontWeight: 500, color: C.onKioskSoft, lineHeight: 1.25 }}>{pick(content.header.title, lang)}</div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, fontSize: 24, fontWeight: 500 }}>
          <div style={{ width: 14, height: 14, borderRadius: 7, background: C.lime }} />
          {SITE_HOST}
        </div>
      </div>
      {project ? (
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            width: 380,
            background: C.paper,
            color: C.ink,
            padding: '36px 32px',
            transform: 'rotate(2deg)',
            boxShadow: '0 30px 40px rgba(3,32,22,0.45)',
          }}
        >
          <div style={{ fontSize: 18, color: C.soft }}>{receiptRef(project)}</div>
          <div style={{ marginTop: 16, fontSize: 44, fontWeight: 800, lineHeight: 1, letterSpacing: -1.2 }}>{shortName(project)}</div>
          {projectLine ? <div style={{ marginTop: 10, fontSize: 20, color: C.stamp }}>{projectLine}</div> : null}
          <div style={{ display: 'flex', marginTop: 22, borderTop: '3px dashed #c9cbc4' }} />
          {figures.map((figure) => (
            <div key={figure.label} style={{ display: 'flex', alignItems: 'baseline', gap: 14, marginTop: 14 }}>
              <div style={{ fontSize: 32, fontWeight: 800 }}>{figure.value}</div>
              <div style={{ fontSize: 18, color: C.soft }}>{figure.label}</div>
            </div>
          ))}
          {status ? (
            <div
              style={{
                display: 'flex',
                marginTop: 'auto',
                alignSelf: 'flex-end',
                border: `5px solid ${C.stamp}`,
                borderRadius: 8,
                padding: '6px 16px',
                color: C.stamp,
                fontSize: 30,
                fontWeight: 800,
                letterSpacing: 3,
                textTransform: 'uppercase',
                transform: 'rotate(-8deg)',
              }}
            >
              {status}
            </div>
          ) : null}
        </div>
      ) : null}
    </div>,
    { width: 1200, height: 630, fonts: fonts.length ? fonts : undefined, headers: { 'Cache-Control': 'public, max-age=86400, s-maxage=86400' } },
  );
}
