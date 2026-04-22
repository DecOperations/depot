import fs from 'node:fs';
import path from 'node:path';
import { config as loadEnv } from 'dotenv';
import type { Config } from 'drizzle-kit';

/** Resolve monorepo root so `pnpm db:push` sees `DATABASE_URL` from root or `apps/web/.env.local`. */
function findRepoRoot(start: string): string {
  let dir = path.resolve(start);
  for (let i = 0; i < 10; i++) {
    if (
      fs.existsSync(path.join(dir, 'pnpm-workspace.yaml')) ||
      fs.existsSync(path.join(dir, 'turbo.json'))
    ) {
      return dir;
    }
    const parent = path.dirname(dir);
    if (parent === dir) break;
    dir = parent;
  }
  return path.resolve(start);
}

const root = findRepoRoot(process.cwd());
loadEnv({ path: path.join(root, '.env.local') });
loadEnv({ path: path.join(root, 'apps/web/.env.local'), override: true });

export default {
  schema: './src/schema.ts',
  out: './migrations',
  dialect: 'postgresql',
  dbCredentials: {
    url: process.env.DATABASE_URL!,
  },
  verbose: true,
  strict: true,
} satisfies Config;
