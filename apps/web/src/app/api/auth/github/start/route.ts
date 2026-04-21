import { NextResponse } from 'next/server';
import { randomBytes } from 'node:crypto';
import { getGitHubAuthUrl } from '@xops/auth';

export async function GET() {
  const state = randomBytes(16).toString('hex');
  const url = getGitHubAuthUrl(state);
  const res = NextResponse.redirect(url);
  res.cookies.set('xops_oauth_state', state, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 10 * 60,
  });
  return res;
}
