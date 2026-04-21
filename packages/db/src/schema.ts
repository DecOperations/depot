import {
  pgTable,
  text,
  integer,
  boolean,
  timestamp,
  pgEnum,
  index,
  uniqueIndex,
} from 'drizzle-orm/pg-core';

// ── Enums ─────────────────────────────────────

export const deploymentStatusEnum = pgEnum('deployment_status', [
  'draft',
  'queued',
  'building',
  'publishing',
  'ready',
  'failed',
  'cancelled',
]);

export const frameworkEnum = pgEnum('framework', [
  'nextjs',
  'vite',
  'astro',
  'react-spa',
  'nuxt',
  'sveltekit',
  'html',
  'unknown',
]);

export const sourceTypeEnum = pgEnum('source_type', [
  'github',
  'upload',
  'template',
  'cli',
]);

export const creditReasonEnum = pgEnum('credit_reason', [
  'purchase',
  'deployment',
  'refund',
  'free_tier',
  'promotion',
]);

// ── Tables ────────────────────────────────────

export const users = pgTable('users', {
  id: text('id').primaryKey(),
  email: text('email'),
  name: text('name'),
  avatarUrl: text('avatar_url'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const wallets = pgTable(
  'wallets',
  {
    id: text('id').primaryKey(),
    userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
    address: text('address').notNull(),
    chain: text('chain').notNull().default('evm'),
    verifiedAt: timestamp('verified_at').notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (t) => [
    uniqueIndex('wallets_address_chain_unique').on(t.address, t.chain),
    index('wallets_user_id_idx').on(t.userId),
  ],
);

export const githubAccounts = pgTable(
  'github_accounts',
  {
    id: text('id').primaryKey(),
    userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
    githubUserId: integer('github_user_id').notNull(),
    username: text('username').notNull(),
    accessTokenRef: text('access_token_ref'), // stored encrypted in secrets manager
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (t) => [
    uniqueIndex('github_accounts_github_user_id_unique').on(t.githubUserId),
    index('github_accounts_user_id_idx').on(t.userId),
  ],
);

export const projects = pgTable(
  'projects',
  {
    id: text('id').primaryKey(),
    userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
    name: text('name').notNull(),
    slug: text('slug').notNull(),
    repoUrl: text('repo_url'),
    framework: frameworkEnum('framework').notNull().default('unknown'),
    rootDir: text('root_dir').notNull().default('.'),
    buildCommand: text('build_command'),
    outputDir: text('output_dir'),
    productionDeploymentId: text('production_deployment_id'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (t) => [
    uniqueIndex('projects_user_slug_unique').on(t.userId, t.slug),
    index('projects_user_id_idx').on(t.userId),
  ],
);

export const deployments = pgTable(
  'deployments',
  {
    id: text('id').primaryKey(),
    projectId: text('project_id').notNull().references(() => projects.id, { onDelete: 'cascade' }),
    status: deploymentStatusEnum('status').notNull().default('draft'),
    sourceType: sourceTypeEnum('source_type').notNull().default('github'),
    branch: text('branch'),
    commitSha: text('commit_sha'),
    cid: text('cid'),
    publicUrl: text('public_url'),
    manifestPath: text('manifest_path'),
    logPath: text('log_path'),
    costCredits: integer('cost_credits').notNull().default(0),
    duration: integer('duration'), // ms
    startedAt: timestamp('started_at'),
    completedAt: timestamp('completed_at'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (t) => [
    index('deployments_project_id_idx').on(t.projectId),
    index('deployments_status_idx').on(t.status),
  ],
);

export const creditLedger = pgTable(
  'credit_ledger',
  {
    id: text('id').primaryKey(),
    userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
    delta: integer('delta').notNull(),
    reason: creditReasonEnum('reason').notNull(),
    relatedDeploymentId: text('related_deployment_id').references(() => deployments.id),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (t) => [index('credit_ledger_user_id_idx').on(t.userId)],
);

export const domains = pgTable(
  'domains',
  {
    id: text('id').primaryKey(),
    projectId: text('project_id').notNull().references(() => projects.id, { onDelete: 'cascade' }),
    domain: text('domain').notNull(),
    verified: boolean('verified').notNull().default(false),
    verifiedAt: timestamp('verified_at'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (t) => [
    uniqueIndex('domains_domain_unique').on(t.domain),
    index('domains_project_id_idx').on(t.projectId),
  ],
);

export const sessions = pgTable(
  'sessions',
  {
    id: text('id').primaryKey(),
    userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
    token: text('token').notNull(),
    expiresAt: timestamp('expires_at').notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (t) => [
    uniqueIndex('sessions_token_unique').on(t.token),
    index('sessions_user_id_idx').on(t.userId),
  ],
);

// CLI device tokens
export const cliTokens = pgTable(
  'cli_tokens',
  {
    id: text('id').primaryKey(),
    userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
    name: text('name').notNull().default('CLI'),
    token: text('token').notNull(),
    lastUsedAt: timestamp('last_used_at'),
    expiresAt: timestamp('expires_at'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (t) => [
    uniqueIndex('cli_tokens_token_unique').on(t.token),
    index('cli_tokens_user_id_idx').on(t.userId),
  ],
);

// ── Types ─────────────────────────────────────

export type DbUser = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
export type DbProject = typeof projects.$inferSelect;
export type NewProject = typeof projects.$inferInsert;
export type DbDeployment = typeof deployments.$inferSelect;
export type NewDeployment = typeof deployments.$inferInsert;
export type DbCreditLedger = typeof creditLedger.$inferSelect;
export type NewCreditLedger = typeof creditLedger.$inferInsert;
export type DbWallet = typeof wallets.$inferSelect;
export type DbGitHubAccount = typeof githubAccounts.$inferSelect;
export type DbDomain = typeof domains.$inferSelect;
export type DbSession = typeof sessions.$inferSelect;
export type DbCliToken = typeof cliTokens.$inferSelect;
