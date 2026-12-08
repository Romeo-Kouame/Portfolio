import { NextResponse, type NextRequest } from 'next/server';

// French lives at the root and English under /en. Internally every page sits
// under app/[lang], so root addresses are rewritten to /fr without changing
// the URL the visitor sees.
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (pathname === '/en' || pathname.startsWith('/en/')) return NextResponse.next();
  const url = request.nextUrl.clone();
  url.pathname = `/fr${pathname === '/' ? '' : pathname}`;
  return NextResponse.rewrite(url);
}

export const config = {
  // Not the API, the admin, Next internals, the share image or any file.
  matcher: ['/((?!api|admin|og|icon|apple-icon|_next|_vercel|.*\\..*).*)'],
};
