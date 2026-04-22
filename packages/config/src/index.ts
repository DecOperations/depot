import type { Framework } from '@depot/shared';

// ── Framework presets ─────────────────────────

export interface FrameworkPreset {
  id: Framework;
  label: string;
  buildCommand: string;
  outputDir: string;
  installCommand: string;
  icon: string;
}

export const FRAMEWORK_PRESETS: Record<Framework, FrameworkPreset> = {
  nextjs: {
    id: 'nextjs',
    label: 'Next.js',
    buildCommand: 'next build',
    outputDir: 'out',
    installCommand: 'pnpm install',
    icon: '▲',
  },
  vite: {
    id: 'vite',
    label: 'Vite',
    buildCommand: 'vite build',
    outputDir: 'dist',
    installCommand: 'pnpm install',
    icon: '⚡',
  },
  astro: {
    id: 'astro',
    label: 'Astro',
    buildCommand: 'astro build',
    outputDir: 'dist',
    installCommand: 'pnpm install',
    icon: '🚀',
  },
  'react-spa': {
    id: 'react-spa',
    label: 'React SPA',
    buildCommand: 'react-scripts build',
    outputDir: 'build',
    installCommand: 'npm install',
    icon: '⚛',
  },
  nuxt: {
    id: 'nuxt',
    label: 'Nuxt',
    buildCommand: 'nuxt generate',
    outputDir: 'dist',
    installCommand: 'pnpm install',
    icon: '💚',
  },
  sveltekit: {
    id: 'sveltekit',
    label: 'SvelteKit',
    buildCommand: 'vite build',
    outputDir: 'build',
    installCommand: 'pnpm install',
    icon: '🧡',
  },
  html: {
    id: 'html',
    label: 'Static HTML',
    buildCommand: '',
    outputDir: '.',
    installCommand: '',
    icon: '🌐',
  },
  unknown: {
    id: 'unknown',
    label: 'Other',
    buildCommand: 'npm run build',
    outputDir: 'dist',
    installCommand: 'npm install',
    icon: '📦',
  },
};

// ── Credits ───────────────────────────────────

export const CREDITS = {
  FREE_TIER: parseInt(process.env.CREDITS_FREE_TIER ?? '100'),
  PER_DEPLOYMENT: parseInt(process.env.CREDITS_PER_DEPLOYMENT ?? '10'),
  PACKAGES: [
    { id: 'starter', credits: 500, price: 5, label: 'Starter' },
    { id: 'builder', credits: 1500, price: 12, label: 'Builder' },
    { id: 'pro', credits: 5000, price: 35, label: 'Pro' },
  ],
} as const;

// ── Limits ────────────────────────────────────

export const LIMITS = {
  BUILD_TIMEOUT_SECONDS: parseInt(process.env.BUILD_TIMEOUT_SECONDS ?? '300'),
  MAX_OUTPUT_SIZE_MB: 500,
  MAX_PROJECTS_FREE: 3,
  MAX_PROJECTS_PRO: 100,
  DEPLOY_HISTORY_LIMIT: 50,
} as const;

// ── Deployment status display ─────────────────

export const DEPLOYMENT_STATUS_LABELS: Record<string, string> = {
  draft: 'Draft',
  queued: 'Queued',
  building: 'Building',
  publishing: 'Publishing',
  ready: 'Ready',
  failed: 'Failed',
  cancelled: 'Cancelled',
};

export const DEPLOYMENT_STATUS_COLORS: Record<string, string> = {
  draft: 'gray',
  queued: 'blue',
  building: 'yellow',
  publishing: 'purple',
  ready: 'green',
  failed: 'red',
  cancelled: 'gray',
};

// ── IPFS gateways ─────────────────────────────

export const IPFS_GATEWAYS = [
  'https://ipfs.io/ipfs',
  'https://cloudflare-ipfs.com/ipfs',
  'https://dweb.link/ipfs',
] as const;

export function ipfsUrl(cid: string, gateway = IPFS_GATEWAYS[0]): string {
  return `${gateway}/${cid}`;
}
