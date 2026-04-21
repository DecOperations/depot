import { NextRequest, NextResponse } from 'next/server';
import {
  exchangeGitHubCode,
  fetchGitHubUser,
  upsertGitHubUser,
  createSession,
} from '@xops/auth';

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl;
  const code = searchParams.get('code');
  const oauthState = searchParams.get('state');
  const cookieState = req.cookies.get('xops_oauth_state')?.value;

  if (!code) {
    return NextResponse.redirect(new URL('/login?error=no_code', req.url));
  }

  if (!oauthState || !cookieState || oauthState !== cookieState) {
    return NextResponse.redirect(new URL('/login?error=state', req.url));
  }

  try {
    const accessToken = await exchangeGitHubCode(code);
    const githubUser = await fetchGitHubUser(accessToken);
    const userId = await upsertGitHubUser(githubUser, accessToken);
    const sessionToken = await createSession(userId);

    const res = NextResponse.redirect(new URL('/app', req.url));
    res.cookies.delete('xops_oauth_state');
    res.cookies.set('xops_session', sessionToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 30 * 24 * 60 * 60,
    });
    return res;
  } catch (err) {
    console.error('GitHub auth error:', err);
    return NextResponse.redirect(new URL('/login?error=auth_failed', req.url));
  }
}
