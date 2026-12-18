import { NextResponse, type NextRequest } from 'next/server';

// French lives at the root and English under /en. Internally every page sits
// under app/[lang], so root addresses are rewritten to /fr without changing
// the URL the visitor sees.
// Short addresses for a CV or a business card, answered by /api/go.
const SHORT = new Set(['/wa', '/whatsapp', '/github', '/linkedin', '/facebook', '/instagram']);

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (SHORT.has(pathname.toLowerCase())) {
    const url = request.nextUrl.clone();
    url.pathname = `/api/go${pathname.toLowerCase()}`;
    url.search = '';
    return NextResponse.rewrite(url);
  }
  if (pathname === '/en' || pathname.startsWith('/en/')) return NextResponse.next();
  const url = request.nextUrl.clone();
  url.pathname = `/fr${pathname === '/' ? '' : pathname}`;
  return NextResponse.rewrite(url);
}

export const config = {
  // Not the API, the admin, Next internals, the share image or any file.
  matcher: ['/((?!api|admin|og|icon|apple-icon|_next|_vercel|.*\\..*).*)'],
};
