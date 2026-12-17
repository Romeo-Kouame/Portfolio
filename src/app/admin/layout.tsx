import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { mona } from '../fonts';

export const metadata: Metadata = {
  title: 'Admin · Roméo Kouamé',
  robots: { index: false, follow: false },
};

export const viewport: Viewport = { themeColor: '#0f1a2b' };

// The back-office has its own document: no public header, footer or analytics.
export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="fr" className={mona.variable}>
      <body style={{ margin: 0 }}>{children}</body>
    </html>
  );
}
