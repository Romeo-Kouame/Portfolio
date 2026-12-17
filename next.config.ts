import type { NextConfig } from 'next';

const isDev = process.env.NODE_ENV !== 'production';

// Everything the pages may load, and from where. Inline scripts stay allowed
// because statically generated pages can't carry a per-request nonce.
const contentSecurityPolicy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ''} https://challenges.cloudflare.com https://va.vercel-scripts.com https://vercel.live`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://*.public.blob.vercel-storage.com https://cdn.simpleicons.org https://vercel.live https://vercel.com",
  "font-src 'self' data: https://vercel.live",
  "connect-src 'self' https://api.mymemory.translated.net https://va.vercel-scripts.com https://vitals.vercel-insights.com https://vercel.live wss://ws-us3.pusher.com",
  'frame-src https://challenges.cloudflare.com https://vercel.live',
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
  },
  async headers() {
    const week = 'public, max-age=604800, stale-while-revalidate=86400';
    return [
      { source: '/:path*', headers: securityHeaders },
      // Pictures rarely change; the CV may, so it is kept a day.
      { source: '/images/:path*', headers: [{ key: 'Cache-Control', value: week }] },
      { source: '/files/:path*', headers: [{ key: 'Cache-Control', value: 'public, max-age=86400, stale-while-revalidate=604800' }] },
    ];
  },
  async redirects() {
    // Old addresses still shared in CVs and messages.
    return [
      { source: '/projects', destination: '/projets', permanent: true },
      { source: '/projects/:slug', destination: '/projets/:slug', permanent: true },
      { source: '/stack', destination: '/parcours#stack', permanent: true },
      { source: '/reseaux', destination: '/contact', permanent: true },
      { source: '/fr', destination: '/', permanent: true },
      { source: '/fr/:path*', destination: '/:path*', permanent: true },
    ];
  },
};

export default nextConfig;
