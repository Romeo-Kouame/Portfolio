import { isAuthenticated } from '@/server/auth';
import { totpSecret } from '@/server/totp';

export async function GET(request: Request) {
  let authenticated = false;
  try {
    authenticated = await isAuthenticated(request);
  } catch {
    // No database configured: nobody is signed in.
  }
  // twoFactor tells the sign-in form to ask for the six-digit code.
  return Response.json({ authenticated, twoFactor: Boolean(totpSecret()) }, { headers: { 'Cache-Control': 'no-store' } });
}
