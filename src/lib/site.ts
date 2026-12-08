// Site-wide constants, shared by server and client code.
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://romeo-kouame.vercel.app').replace(/\/+$/, '');
export const SITE_HOST = SITE_URL.replace(/^https?:\/\//, '');
export const TIME_ZONE = 'Africa/Abidjan';
