import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { apfel, inter } from '../fonts';

export const metadata: Metadata = {
  title: 'Admin · Roméo Kouamé',
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f2f2ef' },
    { media: '(prefers-color-scheme: dark)', color: '#0f0f0f' },
  ],
};

// The same choice of theme as the public site (localStorage "theme"), set before the first paint.
const THEME_SCRIPT = `try{var d=document.documentElement;var t=localStorage.getItem('theme');if(t!=='light'&&t!=='dark')t=matchMedia('(prefers-color-scheme: light)').matches?'light':'dark';d.dataset.theme=t}catch(e){}`;

// The back-office has its own document: no public header, footer or analytics.
export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="fr" className={`${apfel.variable} ${inter.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body style={{ margin: 0 }}>{children}</body>
    </html>
  );
}
