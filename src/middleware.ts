/**
 * Next.js middleware — Handle @handle routing
 * Rewrites /@{handle} to /(profile)/{handle}
 */

import { NextRequest, NextResponse } from 'next/server';

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Rewrite /@handle paths to (profile) route group
  if (pathname.startsWith('/@')) {
    const rest = pathname.slice(2); // remove /@
    const url = req.nextUrl.clone();
    url.pathname = `/${rest}`;
    return NextResponse.rewrite(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/@:path*'],
};
