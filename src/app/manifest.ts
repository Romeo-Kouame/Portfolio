import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Adjoussou Roméo Kouamé · Portfolio',
    short_name: 'R. Kouamé',
    start_url: '/',
    display: 'standalone',
    background_color: '#aee1ff',
    theme_color: '#aee1ff',
    icons: [
      { src: '/icon.svg', type: 'image/svg+xml', sizes: 'any' },
      { src: '/apple-icon', type: 'image/png', sizes: '180x180' },
    ],
  };
}
