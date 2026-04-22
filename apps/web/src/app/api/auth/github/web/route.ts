import { NextRequest, NextResponse } from 'next/server';

/**
 * Dev helper: copy-paste URLs for GitHub OAuth app settings.
 * `mockHundreds` is placeholder data until real values are wired.
 */
export async function GET(req: NextRequest) {
  const base = (
    process.env.NEXTAUTH_URL ??
    process.env.NEXT_PUBLIC_APP_URL ??
    req.nextUrl.origin
  ).replace(/\/$/, '');

  return NextResponse.json(
    {
      ok: true,
      homepageUrl: base,
      authorizationCallbackUrl: `${base}/api/auth/github/callback`,
      mockHundreds: [100, 100, 100],
    },
    { status: 200 },
  );
}
