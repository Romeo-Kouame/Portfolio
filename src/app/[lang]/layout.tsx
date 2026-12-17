import { Analytics } from '@vercel/analytics/next';
import { SpeedInsights } from '@vercel/speed-insights/next';
import type { Metadata, Viewport } from 'next';
import { notFound } from 'next/navigation';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { Shortcuts } from '@/components/layout/Shortcuts';
import { PreviewBanner } from '@/components/site/PreviewBanner';
import { VisitPing } from '@/components/site/VisitPing';
import { getContent, resumeFor } from '@/lib/content';
import { getCopy, headerCopy } from '@/lib/copy';
import { isLang, LANGS } from '@/lib/i18n';
import { SITE_URL } from '@/lib/site';
import { archivo } from '../fonts';
import '../globals.css';

export const dynamicParams = false;

export function generateStaticParams() {
  return LANGS.map((lang) => ({ lang }));
}

export const viewport: Viewport = {
  // The book opens on its sky-blue page; the blueprint night is a choice made in the preferences.
  themeColor: '#aee1ff',
  colorScheme: 'light dark',
};

// Runs before the first paint, so the chosen theme and motion setting never flash.
// It also answers the number keys until the header has taken over (data-keys-ready):
// a key pressed while the page is still loading opens the page it names.
const PREFERENCES_SCRIPT = `try{var d=document.documentElement;d.dataset.js='';var t=localStorage.getItem('theme');if(t!=='dark')t='light';d.dataset.theme=t;if(localStorage.getItem('motion')==='off')d.dataset.motion='off';if(localStorage.getItem('keys')==='off')d.dataset.keys='off'}catch(e){}addEventListener('keydown',function(e){var d=document.documentElement;if(d.dataset.keysReady!==undefined||d.dataset.keys==='off'||e.metaKey||e.ctrlKey||e.altKey||e.shiftKey||!/^[0-4]$/.test(e.key))return;var t=e.target;if(t&&(t.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)))return;var a=document.querySelector('header a[aria-keyshortcuts="'+e.key+'"]');if(a)location.assign(a.href)});`;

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
      images: [{ url: `/og?lang=${lang}`, width: 1200, height: 630 }],
    },
    twitter: { card: 'summary_large_image', images: [`/og?lang=${lang}`] },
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

  return (
    <html lang={lang} className={archivo.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: PREFERENCES_SCRIPT }} />
      </head>
      <body>
        {content.preview ? <PreviewBanner lang={lang} /> : null}
        <a className="skip-link" href="#main">
          {copy.skip}
        </a>
        <div id="top" />
        <SiteHeader lang={lang} copy={headerCopy(copy)} name={content.header.name} resumeUrl={resumeFor(content, lang)} />
        <main id="main" tabIndex={-1}>
          {children}
        </main>
        <SiteFooter lang={lang} content={content} />
        <Shortcuts copy={copy.shortcuts} />
        <VisitPing />
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
