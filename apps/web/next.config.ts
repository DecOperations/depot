import path from 'node:path';
import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  /**
   * Next 15.5+ no longer accepts top-level `envDir` here (invalid config warning).
   * `@next/env` loads `.env*` from this app directory (`apps/web/`) when you run `next dev`.
   * For a single monorepo file at the repo root, symlink: `apps/web/.env.local` → `../../.env.local`.
   */
  output: 'standalone',
  outputFileTracingRoot: path.join(__dirname, '../..'),
  experimental: {
    serverActions: { allowedOrigins: ['localhost:3000'] },
  },
  transpilePackages: [
    '@depot/shared',
    '@depot/config',
    '@depot/auth',
    '@depot/db',
    '@depot/sdk',
    '@depot/ui',
    '@decoperations/s3worm',
  ],
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'avatars.githubusercontent.com' },
      { protocol: 'https', hostname: 'ipfs.io' },
    ],
  },
};

export default nextConfig;
