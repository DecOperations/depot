/**
 * GitHub OAuth env + authorize URL for the **Next.js app only**.
 *
 * Next/Turbopack can bundle workspace packages such that `process.env.*` reads
 * inside `@depot/auth` do not see `.env.local` the same way as first-party
 * `apps/web` code. Keep authorize URL + env validation here so values resolve.
 */

export function assertGitHubOAuthEnvForWeb(): {
  clientId: string;
  clientSecret: string;
  nextAuthUrl: string;
} {
  const clientId = process.env.GITHUB_CLIENT_ID;
  const clientSecret = process.env.GITHUB_CLIENT_SECRET;
  const nextAuthUrl = process.env.NEXTAUTH_URL;
  if (!clientId || !nextAuthUrl) {
    throw new Error(
      'Missing GITHUB_CLIENT_ID or NEXTAUTH_URL — set them in `apps/web/.env.local` (Next loads `.env*` from the app directory) and restart `next dev`. ' +
        'Use the same host you open in the browser as `NEXTAUTH_URL` (e.g. both `http://localhost:3000`, not `127.0.0.1` vs `localhost` mixed).',
    );
  }
  if (!clientSecret) {
    throw new Error('Missing GITHUB_CLIENT_SECRET');
  }
  return { clientId, clientSecret, nextAuthUrl: nextAuthUrl.replace(/\/$/, '') };
}

export function buildGitHubAuthorizeUrl(state: string): string {
  const { clientId, nextAuthUrl } = assertGitHubOAuthEnvForWeb();
  const redirectUri = `${nextAuthUrl}/api/auth/github/callback`;
  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    scope: 'read:user user:email repo',
    state,
  });
  return `https://github.com/login/oauth/authorize?${params}`;
}
