import { NextResponse } from 'next/server';
import { randomBytes } from 'node:crypto';
import { buildGitHubAuthorizeUrl } from '@/lib/github-oauth-web';

export async function GET() {
  const state = randomBytes(16).toString('hex');
  const url = buildGitHubAuthorizeUrl(state);
  const res = NextResponse.redirect(url);
  res.cookies.set('depot_oauth_state', state, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 10 * 60,
  });
  return res;
}
