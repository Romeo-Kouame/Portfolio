import { Analytics } from '@vercel/analytics/next';
import { SpeedInsights } from '@vercel/speed-insights/next';
import type { Metadata, Viewport } from 'next';
import { notFound } from 'next/navigation';
import { Dock } from '@/components/layout/Dock';
import { SkipLink } from '@/components/layout/SkipLink';
import { Rail, type RailSection } from '@/components/layout/Rail';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { Shortcuts } from '@/components/layout/Shortcuts';
import { Silk } from '@/components/layout/Silk';
import { Smoke } from '@/components/layout/Smoke';
import { Palette } from '@/components/layout/Palette';
import { PointerFx } from '@/components/layout/PointerFx';
import { LangHint } from '@/components/site/LangHint';
import { PreviewBanner } from '@/components/site/PreviewBanner';
import { VisitPing } from '@/components/site/VisitPing';
import { whatsappUrl } from '@/lib/contact';
import { getContent, resumeFor } from '@/lib/content';
import { type Copy, getCopy, headerCopy } from '@/lib/copy';
import { shortName } from '@/lib/format';
import { isLang, LANGS, localePath, pick } from '@/lib/i18n';
import { SITE_URL } from '@/lib/site';
import { apfel, inter } from '../fonts';
import '../globals.css';

// No `dynamicParams = false` here: it would close every page below, so a project
// published from /admin would answer 404 until the next deploy. Unknown languages
// are refused below with notFound(), unknown projects by their page.
export function generateStaticParams() {
  return LANGS.map((lang) => ({ lang }));
}

export const viewport: Viewport = {
  // The studio opens at night; daylight is a choice made with the sun button.
  themeColor: '#0f0f0f',
  colorScheme: 'light dark',
  // The page runs under the notch and the home indicator; the bars keep clear of them.
  viewportFit: 'cover',
  // Android shrinks the page above its keyboard, so what sticks to the bottom stays in sight.
  interactiveWidget: 'resizes-content',
};

// Runs before the first paint, so the chosen theme and motion setting never flash.
// It also answers the number keys until the header has taken over (data-keys-ready):
// a key pressed while the page is still loading opens the page it names.
const PREFERENCES_SCRIPT = `try{var d=document.documentElement;d.dataset.js='';var q=matchMedia('(prefers-color-scheme: light)');var t=localStorage.getItem('theme');if(t==='auto'){d.dataset.themeAuto='';t=q.matches?'light':'dark'}d.dataset.theme=t==='light'?t:'dark';q.addEventListener('change',function(e){if(d.dataset.themeAuto!==undefined)d.dataset.theme=e.matches?'light':'dark'});if(localStorage.getItem('motion')==='off')d.dataset.motion='off';if(localStorage.getItem('keys')==='off')d.dataset.keys='off';if(localStorage.getItem('backdrop')==='off')d.dataset.backdrop='off';if(localStorage.getItem('contrast')==='more')d.dataset.contrast='more';if(localStorage.getItem('readable')==='on')d.dataset.readable='on';var x=localStorage.getItem('text');if(x==='1'||x==='2')d.dataset.text=x;if(sessionStorage.getItem('seen'))d.dataset.seen='';else{sessionStorage.setItem('seen','1');setTimeout(function(){d.dataset.seen=''},2500)}}catch(e){}addEventListener('keydown',function(e){var d=document.documentElement;if(d.dataset.keysReady!==undefined||d.dataset.keys==='off'||e.metaKey||e.ctrlKey||e.altKey||e.shiftKey||!/^[0-4]$/.test(e.key))return;var t=e.target;if(t&&(t.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)))return;var a=document.querySelector('[data-keynav] a[aria-keyshortcuts="'+e.key+'"]');if(a)location.assign(a.href)});`;

/** A short stable name for a set of words: the projects published, to notice a new one. */
function fingerprint(words: string[]): string {
  let hash = 5381;
  for (const char of [...words].sort().join('|')) hash = (hash * 33 + char.charCodeAt(0)) >>> 0;
  return `${words.length}-${hash.toString(36)}`;
}

/** The sections of the home page, in order, with the number keys that lead there. */
function homeSections(copy: Copy, quotes: boolean): RailSection[] {
  const names = copy.folio.sections;
  const list: (RailSection | false)[] = [
    { id: 'accueil', label: names.home, icon: 'home', shortcut: '0' },
    { id: 'a-propos', label: names.about, icon: 'user', shortcut: '3' },
    { id: 'parcours', label: names.career, icon: 'path', shortcut: '2' },
    { id: 'methode', label: names.method, icon: 'stack' },
    { id: 'realisations', label: names.work, icon: 'squaresFour', shortcut: '1' },
    { id: 'outils', label: names.stack, icon: 'wrench' },
    quotes && { id: 'temoignages', label: names.quotes, icon: 'quotes' },
    { id: 'contact', label: names.contact, icon: 'mail', shortcut: '4' },
  ];
  return list.filter((item): item is RailSection => Boolean(item));
}

export async function generateMetadata({ params }: LayoutProps<'/[lang]'>): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  const copy = getCopy(lang);
  const { header } = await getContent();
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: copy.meta.homeTitle, template: `%s · ${header.name}` },
    description: copy.meta.description,
    applicationName: header.name,
    authors: [{ name: header.name, url: SITE_URL }],
    creator: header.name,
    formatDetection: { telephone: false },
    openGraph: {
      type: 'website',
      siteName: header.name,
      locale: lang === 'fr' ? 'fr_FR' : 'en_GB',
      alternateLocale: lang === 'fr' ? 'en_GB' : 'fr_FR',
      images: [{ url: `/og?lang=${lang}&v=2`, width: 1200, height: 630 }],
    },
    twitter: { card: 'summary_large_image', images: [`/og?lang=${lang}&v=2`] },
    // Search Console and Bing Webmaster Tools ownership, set in the environment.
    verification: {
      google: process.env.GOOGLE_SITE_VERIFICATION || undefined,
      other: process.env.BING_SITE_VERIFICATION ? { 'msvalidate.01': process.env.BING_SITE_VERIFICATION } : undefined,
    },
  };
}

export default async function SiteLayout({ children, params }: LayoutProps<'/[lang]'>) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const copy = getCopy(lang);
  const content = await getContent();
  const header = headerCopy(copy);
  const sections = homeSections(copy, content.testimonials.length > 0);

  return (
    <html lang={lang} className={`${apfel.variable} ${inter.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: PREFERENCES_SCRIPT }} />
      </head>
      <body>
        {content.preview ? <PreviewBanner lang={lang} /> : null}
        <SkipLink lang={lang} label={copy.skip} />
        <a className="skip-link" href="#rail">
          {header.rail.skip}
        </a>
        <div id="top" />
        <Smoke />
        <Silk />
        <SiteHeader lang={lang} copy={header} name={content.header.name} resumeUrl={resumeFor(content, lang)} sections={sections} />
        <main id="main" tabIndex={-1}>
          {children}
        </main>
        <SiteFooter lang={lang} content={content} />
        <Rail lang={lang} copy={header} sections={sections} projectsKey={fingerprint(content.projects.map((project) => project.slug))} />
        <Dock
          lang={lang}
          copy={header}
          name={content.header.name}
          sections={sections}
          resumeUrl={resumeFor(content, lang)}
          whatsapp={whatsappUrl(content.contact)}
        />
        <Shortcuts copy={copy.shortcuts} />
        <Palette
          lang={lang}
          copy={copy.palette}
          themeNames={{ light: copy.prefs.light, dark: copy.prefs.dark, now: header.rail.themeNow }}
          sections={sections.map(({ id, label }) => ({ id, label }))}
          pages={[
            { href: localePath(lang, '/'), label: copy.nav.home },
            { href: localePath(lang, '/projets'), label: copy.nav.projects },
            { href: localePath(lang, '/methode'), label: copy.methodPage.title },
            { href: localePath(lang, '/parcours'), label: copy.nav.career },
            { href: localePath(lang, '/a-propos'), label: copy.nav.about },
            { href: localePath(lang, '/contact'), label: copy.nav.contact },
            { href: localePath(lang, '/cv'), label: 'CV' },
            ...(content.uses.length > 0 ? [{ href: localePath(lang, '/outils'), label: copy.uses.title }] : []),
            { href: localePath(lang, '/accessibilite'), label: copy.accessibility.title },
            { href: localePath(lang, '/confidentialite'), label: copy.privacyPage.title },
          ]}
          projects={content.projects
            .filter((project) => !project.archived)
            .map((project) => ({
              href: localePath(lang, `/projets/${project.slug}`),
              label: shortName(project),
              hint: [pick(project.sector, lang) || pick(project.domain, lang), ...(project.tags || [])].filter(Boolean).join(' · '),
            }))}
          resumeUrl={resumeFor(content, lang)}
        />
        <VisitPing />
        <PointerFx />
        <div id="announcer" className="visually-hidden" role="status" aria-live="polite" />
        {lang === 'fr' ? <LangHint /> : null}
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
