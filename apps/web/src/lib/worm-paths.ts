// ─────────────────────────────────────────────────────────────────────────────
//  depot s3worm key conventions
//  Canonical paths for every object in the depot bucket — do not build keys elsewhere.
// ─────────────────────────────────────────────────────────────────────────────

export const wormPaths = {
  userProfile: (userId: string) => `users/${userId}/profile.json`,

  userCredits: (userId: string) => `users/${userId}/credits.json`,

  projectMeta: (userId: string, slug: string) =>
    `users/${userId}/projects/${slug}/project.json`,

  projectSettings: (userId: string, slug: string) =>
    `users/${userId}/projects/${slug}/settings.json`,

  deployManifest: (userId: string, slug: string, deployId: string) =>
    `users/${userId}/projects/${slug}/deployments/${deployId}/manifest.json`,

  deployBuild: (userId: string, slug: string, deployId: string) =>
    `users/${userId}/projects/${slug}/deployments/${deployId}/build.json`,

  deployIpfs: (userId: string, slug: string, deployId: string) =>
    `users/${userId}/projects/${slug}/deployments/${deployId}/ipfs.json`,

  deployLogs: (userId: string, slug: string, deployId: string) =>
    `users/${userId}/projects/${slug}/deployments/${deployId}/logs.txt`,

  artifact: (userId: string, slug: string, deployId: string, file: string) =>
    `users/${userId}/projects/${slug}/deployments/${deployId}/artifacts/${file}`,

  deploymentPrefix: (userId: string, slug: string, deployId: string) =>
    `users/${userId}/projects/${slug}/deployments/${deployId}/`,

  projectPrefix: (userId: string, slug: string) =>
    `users/${userId}/projects/${slug}/`,
} as const;

export type WormPaths = typeof wormPaths;
