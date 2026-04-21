import path from 'node:path';
import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  output: 'standalone',
  outputFileTracingRoot: path.join(__dirname, '../..'),
  experimental: {
    serverActions: { allowedOrigins: ['localhost:3000'] },
  },
  transpilePackages: [
    '@xops/shared',
    '@xops/config',
    '@xops/auth',
    '@xops/db',
    '@xops/sdk',
    '@xops/ui',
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
