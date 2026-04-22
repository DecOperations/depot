// ─────────────────────────────────────────────
//  @depot/shared — Platform-wide types
// ─────────────────────────────────────────────

// ── Entities ──────────────────────────────────

export interface User {
  id: string;
  email: string | null;
  name: string | null;
  avatarUrl: string | null;
  createdAt: Date;
}

export interface Wallet {
  id: string;
  userId: string;
  address: string;
  chain: string;
  verifiedAt: Date;
}

export interface GitHubAccount {
  id: string;
  userId: string;
  githubUserId: number;
  username: string;
  createdAt: Date;
}

export interface Project {
  id: string;
  userId: string;
  name: string;
  slug: string;
  repoUrl: string | null;
  framework: Framework;
  rootDir: string;
  buildCommand: string | null;
  outputDir: string | null;
  productionDeploymentId: string | null;
  createdAt: Date;
  updatedAt: Date;
}

/** API body for POST /api/projects */
export interface CreateProjectInput {
  name: string;
  repoUrl?: string;
  framework?: Framework;
  rootDir?: string;
  buildCommand?: string;
  outputDir?: string;
}

/** API body for PATCH /api/projects/:id */
export interface UpdateProjectInput {
  name?: string;
  repoUrl?: string | null;
  framework?: Framework;
  rootDir?: string;
  buildCommand?: string | null;
  outputDir?: string | null;
  productionDeploymentId?: string | null;
}

/** API body for POST /api/deployments */
export interface CreateDeploymentInput {
  projectId: string;
  config?: DepotConfig;
  message?: string;
  production?: boolean;
}

/** CLI / SDK view of the storage prefix for a project slug */
export interface StorageNamespace {
  projectSlug: string;
  prefix: string;
  bucket?: string;
}

export interface Deployment {
  id: string;
  projectId: string;
  status: DeploymentStatus;
  sourceType: SourceType;
  branch: string | null;
  commitSha: string | null;
  cid: string | null;
  publicUrl: string | null;
  manifestPath: string | null;
  logPath: string | null;
  costCredits: number;
  duration: number | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreditLedger {
  id: string;
  userId: string;
  delta: number;
  reason: CreditReason;
  relatedDeploymentId: string | null;
  createdAt: Date;
}

// ── Enums ─────────────────────────────────────

export type DeploymentStatus =
  | 'draft'
  | 'queued'
  | 'building'
  | 'publishing'
  | 'ready'
  | 'failed'
  | 'cancelled';

export type SourceType = 'github' | 'upload' | 'template' | 'cli';

export type Framework =
  | 'nextjs'
  | 'vite'
  | 'astro'
  | 'react-spa'
  | 'nuxt'
  | 'sveltekit'
  | 'html'
  | 'unknown';

export type CreditReason =
  | 'purchase'
  | 'deployment'
  | 'refund'
  | 'free_tier'
  | 'promotion';

// ── Config ────────────────────────────────────

export interface DepotConfig {
  name?: string;
  framework?: Framework;
  rootDir?: string;
  buildCommand?: string;
  outputDir?: string;
  installCommand?: string;
  nodeVersion?: string;
  env?: Record<string, string>;
  routes?: RouteRule[];
  headers?: HeaderRule[];
  ignore?: string[];
}

export interface RouteRule {
  src: string;
  dest: string;
  status?: number;
}

export interface HeaderRule {
  source: string;
  headers: Array<{ key: string; value: string }>;
}

// ── s3worm ────────────────────────────────────

export interface DeploymentManifest {
  deploymentId: string;
  projectId: string;
  projectSlug: string;
  userId: string;
  framework: Framework;
  status: DeploymentStatus;
  branch: string | null;
  commitSha: string | null;
  buildCommand: string | null;
  outputDir: string | null;
  cid: string | null;
  publicUrl: string | null;
  costCredits: number;
  startedAt: Date | null;
  completedAt: Date | null;
  createdAt: Date;
}

export interface IpfsRecord {
  cid: string;
  gatewayUrl: string;
  pinned: boolean;
  pinnedAt: Date;
  provider: 'w3up' | 'pinata' | 'nft.storage' | 'mock';
}

// ── API responses ─────────────────────────────

export interface ApiResponse<T> {
  data: T;
  error: null;
}

export interface ApiError {
  data: null;
  error: {
    code: string;
    message: string;
    details?: unknown;
  };
}

export type ApiResult<T> = ApiResponse<T> | ApiError;

// ── Build runner ──────────────────────────────

export interface BuildJob {
  deploymentId: string;
  projectId: string;
  userId: string;
  /** S3 namespace segment; falls back to projectId when omitted */
  projectSlug?: string;
  config: DepotConfig;
  repoUrl: string | null;
  commitSha: string | null;
  branch: string | null;
}

export interface BuildResult {
  success: boolean;
  outputDir: string | null;
  cid: string | null;
  publicUrl: string | null;
  logs: string;
  duration: number;
  error?: string;
}

// ── Utils ─────────────────────────────────────

export function slugify(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

export function generateId(prefix?: string): string {
  const rand = Math.random().toString(36).slice(2, 9);
  const ts = Date.now().toString(36);
  return prefix ? `${prefix}_${ts}${rand}` : `${ts}${rand}`;
}

export function formatCredits(n: number): string {
  return n.toLocaleString();
}
