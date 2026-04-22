// GitHub OAuth flow helpers

export function getGitHubAuthUrl(state: string): string {
  const params = new URLSearchParams({
    client_id: process.env.GITHUB_CLIENT_ID!,
    redirect_uri: `${process.env.NEXTAUTH_URL}/api/auth/github/callback`,
    scope: 'read:user user:email repo',
    state,
  });
  return `https://github.com/login/oauth/authorize?${params}`;
}

export async function exchangeGitHubCode(
  code: string,
  creds?: { clientId: string; clientSecret: string },
): Promise<string> {
  const client_id = creds?.clientId ?? process.env.GITHUB_CLIENT_ID;
  const client_secret = creds?.clientSecret ?? process.env.GITHUB_CLIENT_SECRET;
  const res = await fetch('https://github.com/login/oauth/access_token', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify({
      client_id,
      client_secret,
      code,
    }),
  });

  if (!res.ok) throw new Error('Failed to exchange GitHub code');
  const data = (await res.json()) as { access_token?: string; error?: string };
  if (data.error || !data.access_token) {
    throw new Error(data.error ?? 'No access token returned');
  }
  return data.access_token;
}

export interface GitHubRepo {
  id: number;
  name: string;
  full_name: string;
  html_url: string;
  clone_url: string;
  default_branch: string;
  private: boolean;
  updated_at: string;
}

export async function fetchUserRepos(accessToken: string): Promise<GitHubRepo[]> {
  const res = await fetch(
    'https://api.github.com/user/repos?sort=updated&per_page=50&type=owner',
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        Accept: 'application/vnd.github.v3+json',
      },
    },
  );
  if (!res.ok) throw new Error('Failed to fetch repos');
  return res.json() as Promise<GitHubRepo[]>;
}
