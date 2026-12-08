// Creates the secret for two-factor sign-in to /admin.
// 1. `npm run totp:setup`
// 2. Scan the otpauth link (or type the secret) in an authenticator app.
// 3. Set ADMIN_TOTP_SECRET to the secret in Vercel, then redeploy.
import { newSecret, totp } from '../src/server/totp.ts';

const secret = newSecret();
const label = encodeURIComponent('Portfolio admin');
console.log('Secret (ADMIN_TOTP_SECRET) :', secret);
console.log('Lien à ouvrir ou à transformer en QR code :');
console.log(`otpauth://totp/${label}?secret=${secret}&issuer=${label}&digits=6&period=30`);
console.log('Code actuel, pour vérifier l’application :', totp(secret));
