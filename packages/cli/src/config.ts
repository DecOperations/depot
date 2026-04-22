import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import Conf from 'conf';

export interface LinkFile {
  projectId: string;
  slug: string;
}

interface DepotCliConfig {
  token?: string;
  apiUrl: string;
}

export const store = new Conf<DepotCliConfig>({
  projectName: 'depot',
  defaults: {
    apiUrl: process.env.DEPOT_API_URL ?? 'https://depot.dev',
  },
});

export function getToken(): string | undefined {
  return store.get('token');
}

export function setToken(token: string): void {
  store.set('token', token);
}

export function clearToken(): void {
  store.delete('token');
}

export function getApiUrl(): string {
  return store.get('apiUrl');
}

export function requireAuth(): string {
  const token = getToken();
  if (!token) {
    console.error('Not logged in. Run: depot login');
    process.exit(1);
  }
  return token;
}

const LINK_REL = join('.depot', 'link.json');

export function readLink(cwd = process.cwd()): LinkFile | null {
  const p = join(cwd, LINK_REL);
  if (!existsSync(p)) return null;
  try {
    return JSON.parse(readFileSync(p, 'utf-8')) as LinkFile;
  } catch {
    return null;
  }
}

export function writeLink(data: LinkFile, cwd = process.cwd()): void {
  const dir = join(cwd, '.depot');
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(cwd, LINK_REL), `${JSON.stringify(data, null, 2)}\n`);
}

