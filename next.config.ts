import type { NextConfig } from 'next';

const isDev = process.env.NODE_ENV !== 'production';
// The Vercel toolbar (comments on preview deployments) is only allowed where it appears.
const toolbar = process.env.VERCEL_ENV === 'preview';
const live = (...sources: string[]) => (toolbar ? sources : []);

// Everything the pages may load, and from where. Inline scripts stay allowed
// because statically generated pages can't carry a per-request nonce.
const contentSecurityPolicy = [
  "default-src 'self'",
  [
    "script-src 'self' 'unsafe-inline'",
    ...(isDev ? ["'unsafe-eval'"] : []),
    'https://challenges.cloudflare.com https://va.vercel-scripts.com',
    ...live('https://vercel.live'),
  ].join(' '),
  "style-src 'self' 'unsafe-inline'",
  ["img-src 'self' data: blob: https://*.public.blob.vercel-storage.com https://cdn.simpleicons.org", ...live('https://vercel.live https://vercel.com')].join(
    ' ',
  ),
  ["font-src 'self' data:", ...live('https://vercel.live')].join(' '),
  [
    "connect-src 'self' https://api.mymemory.translated.net https://va.vercel-scripts.com https://vitals.vercel-insights.com",
    ...live('https://vercel.live wss://ws-us3.pusher.com'),
  ].join(' '),
  ['frame-src https://challenges.cloudflare.com', ...live('https://vercel.live')].join(' '),
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
  // Only where the site is served over HTTPS: Safari would also upgrade http://localhost.
  ...(process.env.VERCEL ? ['upgrade-insecure-requests'] : []),
].join('; ');

const securityHeaders = [
  { key: 'Content-Security-Policy', value: contentSecurityPolicy },
  { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains' },
  { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
  // Other sites may link to the pages, not embed their files (the share image is fetched by servers, not browsers).
  { key: 'Cross-Origin-Resource-Policy', value: 'same-site' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  images: {
    // Pictures uploaded from the admin are served by Vercel Blob.
    remotePatterns: [{ protocol: 'https', hostname: '*.public.blob.vercel-storage.com' }],
    // AVIF first: a third lighter than WebP for the same photo.
    formats: ['image/avif', 'image/webp'],
  },
  async headers() {
    const week = 'public, max-age=604800, stale-while-revalidate=86400';
    return [
      { source: '/:path*', headers: securityHeaders },
      // Pictures rarely change; the CV may, so it is kept a day.
      { source: '/images/:path*', headers: [{ key: 'Cache-Control', value: week }] },
      { source: '/files/:path*', headers: [{ key: 'Cache-Control', value: 'public, max-age=86400, stale-while-revalidate=604800' }] },
      // The share picture may be shown straight from this site by a messaging app's web client.
      { source: '/og', headers: [{ key: 'Cross-Origin-Resource-Policy', value: 'cross-origin' }] },
    ];
  },
  async redirects() {
    // Old addresses still shared in CVs and messages.
    return [
      { source: '/projects', destination: '/projets', permanent: true },
      { source: '/projects/:slug', destination: '/projets/:slug', permanent: true },
      { source: '/en/projects', destination: '/en/projets', permanent: true },
      { source: '/en/projects/:slug', destination: '/en/projets/:slug', permanent: true },
      { source: '/en/career', destination: '/en/parcours', permanent: true },
      { source: '/en/about', destination: '/en/a-propos', permanent: true },
      { source: '/stack', destination: '/parcours#stack', permanent: true },
      { source: '/reseaux', destination: '/contact', permanent: true },
      { source: '/fr', destination: '/', permanent: true },
      { source: '/fr/:path*', destination: '/:path*', permanent: true },
    ];
  },
};

export default nextConfig;
