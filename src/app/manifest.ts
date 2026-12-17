import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Adjoussou Roméo Kouamé · Portfolio',
    short_name: 'R. Kouamé',
    start_url: '/',
    display: 'standalone',
    background_color: '#0f1a2b',
    theme_color: '#0f1a2b',
    icons: [
      { src: '/icon.svg', type: 'image/svg+xml', sizes: 'any' },
      { src: '/apple-icon', type: 'image/png', sizes: '180x180' },
    ],
  };
}
