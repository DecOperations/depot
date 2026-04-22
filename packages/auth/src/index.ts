import { SiweMessage } from 'siwe';
import {
  db,
  users,
  wallets,
  githubAccounts,
  sessions,
  cliTokens,
  creditLedger,
} from '@depot/db';
import { eq, and, desc } from 'drizzle-orm';
import { generateId } from '@depot/shared';
import { createHash, randomBytes } from 'crypto';

// ── Session ───────────────────────────────────

export interface SessionData {
  userId: string;
  siweNonce?: string;
}

export async function createSession(userId: string): Promise<string> {
  const token = randomBytes(32).toString('hex');
  const id = generateId('sess');
  const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000); // 30 days

  await db.insert(sessions).values({ id, userId, token, expiresAt });
  return token;
}

export async function validateSession(
  token: string,
): Promise<{ userId: string } | null> {
  const [session] = await db
    .select()
    .from(sessions)
    .where(eq(sessions.token, token))
    .limit(1);

  if (!session || session.expiresAt < new Date()) return null;
  return { userId: session.userId };
}

export async function deleteSession(token: string): Promise<void> {
  await db.delete(sessions).where(eq(sessions.token, token));
}

// ── GitHub OAuth ──────────────────────────────

export interface GitHubUserData {
  id: number;
  login: string;
  name: string | null;
  email: string | null;
  avatar_url: string;
}

export async function fetchGitHubUser(
  accessToken: string,
): Promise<GitHubUserData> {
  const res = await fetch('https://api.github.com/user', {
    headers: {
      Authorization: `Bearer ${accessToken}`,
      Accept: 'application/vnd.github.v3+json',
    },
  });
  if (!res.ok) throw new Error('Failed to fetch GitHub user');
  return res.json() as Promise<GitHubUserData>;
}

export async function upsertGitHubUser(
  githubUser: GitHubUserData,
  accessToken: string,
): Promise<string> {
  // Check for existing github account
  const [existing] = await db
    .select()
    .from(githubAccounts)
    .where(eq(githubAccounts.githubUserId, githubUser.id))
    .limit(1);

  if (existing) {
    // Update token ref
    await db
      .update(githubAccounts)
      .set({ accessTokenRef: hashToken(accessToken) })
      .where(eq(githubAccounts.id, existing.id));
    return existing.userId;
  }

  // Create new user + github account
  const userId = generateId('usr');
  await db.insert(users).values({
    id: userId,
    email: githubUser.email,
    name: githubUser.name ?? githubUser.login,
    avatarUrl: githubUser.avatar_url,
  });

  await db.insert(githubAccounts).values({
    id: generateId('gh'),
    userId,
    githubUserId: githubUser.id,
    username: githubUser.login,
    accessTokenRef: hashToken(accessToken),
  });

  // Grant free tier credits
  await grantFreeCredits(userId);

  return userId;
}

// ── SIWE / Wallet ─────────────────────────────

export interface SiweVerifyResult {
  address: string;
  chainId: number;
}

export function generateSiweNonce(): string {
  return randomBytes(16).toString('hex');
}

export async function verifySiweMessage(
  message: string,
  signature: string,
): Promise<SiweVerifyResult> {
  const siwe = new SiweMessage(message);
  const { data, success, error } = await siwe.verify({ signature });
  if (!success) throw new Error(error?.type ?? 'SIWE verification failed');
  return { address: data.address, chainId: data.chainId };
}

export async function linkWallet(
  userId: string,
  address: string,
  chain = 'evm',
): Promise<void> {
  const existing = await db
    .select()
    .from(wallets)
    .where(and(eq(wallets.address, address), eq(wallets.chain, chain)))
    .limit(1);

  if (existing.length > 0) return; // already linked

  await db.insert(wallets).values({
    id: generateId('wal'),
    userId,
    address: address.toLowerCase(),
    chain,
    verifiedAt: new Date(),
  });
}

// ── CLI Tokens ────────────────────────────────

export async function createCliToken(
  userId: string,
  name = 'CLI',
): Promise<string> {
  const token = randomBytes(32).toString('hex');
  const id = generateId('cli');
  await db.insert(cliTokens).values({ id, userId, token, name });
  return token;
}

export async function validateCliToken(
  token: string,
): Promise<{ userId: string } | null> {
  const [row] = await db
    .select()
    .from(cliTokens)
    .where(eq(cliTokens.token, token))
    .limit(1);

  if (!row) return null;

  // Update last used
  await db
    .update(cliTokens)
    .set({ lastUsedAt: new Date() })
    .where(eq(cliTokens.id, row.id));

  return { userId: row.userId };
}

// ── Credits helpers ───────────────────────────

async function grantFreeCredits(userId: string): Promise<void> {
  await db.insert(creditLedger).values({
    id: generateId('crd'),
    userId,
    delta: parseInt(process.env.CREDITS_FREE_TIER ?? '100'),
    reason: 'free_tier',
    relatedDeploymentId: null,
  });
}

// ── Utils ─────────────────────────────────────

function hashToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}

export async function getUserById(userId: string) {
  const [user] = await db
    .select()
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);
  return user ?? null;
}

export async function listWallets(userId: string) {
  return db.select().from(wallets).where(eq(wallets.userId, userId));
}

export async function deleteWallet(userId: string, walletId: string): Promise<boolean> {
  const res = await db
    .delete(wallets)
    .where(and(eq(wallets.id, walletId), eq(wallets.userId, userId)))
    .returning({ id: wallets.id });
  return res.length > 0;
}

export async function listCliTokens(userId: string) {
  return db
    .select({
      id: cliTokens.id,
      name: cliTokens.name,
      lastUsedAt: cliTokens.lastUsedAt,
      createdAt: cliTokens.createdAt,
    })
    .from(cliTokens)
    .where(eq(cliTokens.userId, userId))
    .orderBy(desc(cliTokens.createdAt));
}

export async function deleteCliToken(userId: string, tokenId: string): Promise<boolean> {
  const res = await db
    .delete(cliTokens)
    .where(and(eq(cliTokens.id, tokenId), eq(cliTokens.userId, userId)))
    .returning({ id: cliTokens.id });
  return res.length > 0;
}

export * from './github-oauth.js';
