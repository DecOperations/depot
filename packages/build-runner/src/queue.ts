import { randomUUID } from 'node:crypto';
import { Queue, Worker } from 'bullmq';
import IORedis from 'ioredis';
import { eq } from 'drizzle-orm';
import { db, deployments } from '@depot/db';
import { LIMITS } from '@depot/config';
import type { BuildJob } from '@depot/shared';
import { BuildRunner } from './runner.js';
import { getWorm } from './worm.js';
import { wormPaths } from './worm-paths.js';

const QUEUE_NAME = 'depot-build';

export type QueuedBuildJob = BuildJob & { projectSlug: string };

let sharedRedis: IORedis | null = null;
let buildQueue: Queue | null = null;
let buildWorker: Worker | null = null;

function optionalRedisUrl(): string | undefined {
  return process.env.REDIS_URL;
}

function requireRedisUrl(): string {
  const url = optionalRedisUrl();
  if (!url) throw new Error('REDIS_URL is required for the build queue');
  return url;
}

function getSharedRedis(): IORedis {
  if (!sharedRedis) {
    sharedRedis = new IORedis(requireRedisUrl(), { maxRetriesPerRequest: null });
  }
  return sharedRedis;
}

export async function pingBuildRedis(): Promise<boolean> {
  if (!optionalRedisUrl()) return false;
  try {
    await getSharedRedis().ping();
    return true;
  } catch {
    return false;
  }
}

export function getBuildQueue(): Queue {
  if (!buildQueue) {
    buildQueue = new Queue(QUEUE_NAME, {
      connection: getSharedRedis(),
      defaultJobOptions: {
        attempts: 1,
        removeOnComplete: { count: 500 },
        removeOnFail: { count: 200 },
      },
    });
  }
  return buildQueue;
}

export async function enqueueBuildJob(data: QueuedBuildJob): Promise<void> {
  const q = getBuildQueue();
  await q.add('run', data, { jobId: data.deploymentId });
}

export async function getBuildJobState(
  deploymentId: string,
): Promise<{ state: string | null }> {
  if (!optionalRedisUrl()) return { state: null };
  const q = getBuildQueue();
  const job = await q.getJob(deploymentId);
  if (!job) return { state: null };
  const state = await job.getState();
  return { state };
}

export function startBuildWorker(logger: {
  info: (obj: Record<string, unknown>, msg?: string) => void;
  error: (obj: Record<string, unknown>, msg?: string) => void;
}): Worker {
  if (buildWorker) return buildWorker;

  const runner = new BuildRunner();
  buildWorker = new Worker(
    QUEUE_NAME,
    async (job) => {
      try {
        await processBuildJob(job.data as QueuedBuildJob, runner);
      } catch (err) {
        const depId = (job.data as QueuedBuildJob).deploymentId;
        logger.error({ err, deploymentId: depId }, 'processBuildJob crashed');
        await db
          .update(deployments)
          .set({ status: 'failed', completedAt: new Date() })
          .where(eq(deployments.id, depId));
        throw err;
      }
    },
    {
      connection: getSharedRedis().duplicate(),
      concurrency: 1,
      lockDuration: LIMITS.BUILD_TIMEOUT_SECONDS * 1000 + 120_000,
    },
  );

  buildWorker.on('failed', (job, err) => {
    logger.error(
      { err, deploymentId: job?.data?.deploymentId, jobId: job?.id },
      'Build job failed',
    );
  });

  return buildWorker;
}

function wormIpfsProviderLabel(): 'mock' | 'pinata' | 'w3up' | 'nft.storage' {
  const p = (process.env.IPFS_PROVIDER ?? 'mock').toLowerCase();
  if (p === 'pinata') return 'pinata';
  if (p === 'w3up') return 'w3up';
  if (p === 'nft.storage') return 'nft.storage';
  return 'mock';
}

async function processBuildJob(job: QueuedBuildJob, runner: BuildRunner): Promise<void> {
  const worm = getWorm();
  const startedAt = Date.now();
  const slug = job.projectSlug;

  await db
    .update(deployments)
    .set({ status: 'building', startedAt: new Date() })
    .where(eq(deployments.id, job.deploymentId));

  const result = await runner.run({ ...job, projectSlug: slug });

  const logKey = wormPaths.deployLogs(job.userId, slug, job.deploymentId);
  await worm.putBytes(logKey, new TextEncoder().encode(result.logs), 'text/plain');

  if (result.success && result.cid) {
    const ipfsKey = wormPaths.deployIpfs(job.userId, slug, job.deploymentId);
    await worm.save(ipfsKey, {
      cid: result.cid,
      gatewayUrl: result.publicUrl ?? `https://ipfs.io/ipfs/${result.cid}`,
      pinned: true,
      pinnedAt: new Date().toISOString(),
      provider: wormIpfsProviderLabel(),
    });

    const manifestKey = wormPaths.deployManifest(job.userId, slug, job.deploymentId);
    await worm.save(manifestKey, {
      deploymentId: job.deploymentId,
      projectId: job.projectId,
      projectSlug: slug,
      userId: job.userId,
      framework: (job.config.framework as string) ?? 'unknown',
      status: 'ready',
      branch: job.branch,
      commitSha: job.commitSha,
      buildCommand: job.config.buildCommand ?? null,
      outputDir: job.config.outputDir ?? null,
      cid: result.cid,
      publicUrl: result.publicUrl,
      costCredits: 10,
      startedAt: new Date(startedAt).toISOString(),
      completedAt: new Date().toISOString(),
      createdAt: new Date(startedAt).toISOString(),
    });

    await db
      .update(deployments)
      .set({
        status: 'ready',
        cid: result.cid,
        publicUrl: result.publicUrl,
        manifestPath: manifestKey,
        logPath: logKey,
        duration: result.duration,
        completedAt: new Date(),
      })
      .where(eq(deployments.id, job.deploymentId));
  } else {
    await db
      .update(deployments)
      .set({
        status: 'failed',
        logPath: logKey,
        duration: result.duration,
        completedAt: new Date(),
      })
      .where(eq(deployments.id, job.deploymentId));
  }
}

export async function shutdownBuildQueue(): Promise<void> {
  await buildWorker?.close();
  buildWorker = null;
  await buildQueue?.close();
  buildQueue = null;
  if (sharedRedis) {
    await sharedRedis.quit();
    sharedRedis = null;
  }
}

/** S3 connectivity: expect 404 for a random key (bucket reachable). */
export async function probeS3Head(): Promise<boolean> {
  try {
    const worm = getWorm();
    await worm.headObject(`__depot_probe__/${randomUUID()}`);
    return true;
  } catch (err: unknown) {
    const status = (err as { $metadata?: { httpStatusCode?: number } })?.$metadata?.httpStatusCode;
    return status === 404;
  }
}
