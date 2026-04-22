import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  if (!pathname.startsWith('/app')) {
    return NextResponse.next();
  }
  const session = req.cookies.get('depot_session')?.value;
  if (!session) {
    const url = req.nextUrl.clone();
    url.pathname = '/login';
    url.searchParams.set('next', pathname);
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

/** Include exact `/app` — `/app/:path*` alone can miss the bare path in some Next versions. */
export const config = {
  matcher: ['/app', '/app/:path*'],
};
