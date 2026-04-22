import Fastify from 'fastify';
import { sql } from 'drizzle-orm';
import { db } from '@depot/db';
import { z } from 'zod';
import {
  enqueueBuildJob,
  getBuildJobState,
  pingBuildRedis,
  probeS3Head,
  shutdownBuildQueue,
  startBuildWorker,
  type QueuedBuildJob,
} from '@depot/build-runner';

const server = Fastify({ logger: true });

const RATE_WINDOW_MS = 60_000;
const RATE_MAX = 30;
const rateHits = new Map<string, number[]>();

function rateLimitOk(userId: string): boolean {
  const now = Date.now();
  const windowStart = now - RATE_WINDOW_MS;
  const prev = rateHits.get(userId) ?? [];
  const kept = prev.filter((t) => t > windowStart);
  if (kept.length >= RATE_MAX) {
    rateHits.set(userId, kept);
    return false;
  }
  kept.push(now);
  rateHits.set(userId, kept);
  return true;
}

server.addHook('onRequest', async (req, reply) => {
  if (req.url === '/health' || req.url.startsWith('/health?')) return;
  const secret = req.headers['x-builder-secret'];
  if (secret !== process.env.BUILDER_SECRET) {
    reply.code(401).send({ error: 'Unauthorized' });
  }
});

server.get('/health', async () => {
  const checks = {
    ok: true as boolean,
    db: false,
    redis: false,
    s3: false,
    ts: Date.now(),
  };
  try {
    await db.execute(sql`select 1`);
    checks.db = true;
  } catch (err) {
    server.log.error({ err }, 'health db');
  }
  checks.redis = await pingBuildRedis();
  checks.s3 = await probeS3Head();
  checks.ok = checks.db && checks.redis && checks.s3;
  return checks;
});

const BuildJobSchema = z.object({
  deploymentId: z.string(),
  projectId: z.string(),
  userId: z.string(),
  projectSlug: z.string(),
  config: z.object({
    buildCommand: z.string().optional(),
    outputDir: z.string().optional(),
    framework: z.string().optional(),
    rootDir: z.string().optional(),
    installCommand: z.string().optional(),
  }),
  repoUrl: z.string().nullable(),
  commitSha: z.string().nullable(),
  branch: z.string().nullable(),
});

server.post('/build', async (req, reply) => {
  const parsed = BuildJobSchema.safeParse(req.body);
  if (!parsed.success) {
    return reply.code(400).send({ error: parsed.error.issues });
  }

  if (!rateLimitOk(parsed.data.userId)) {
    return reply.code(429).send({ error: 'Rate limit exceeded' });
  }

  const job = parsed.data;

  try {
    await enqueueBuildJob(job as QueuedBuildJob);
  } catch (err) {
    server.log.error({ err, deploymentId: job.deploymentId }, 'enqueue failed');
    return reply.code(503).send({ error: 'Queue unavailable' });
  }

  return reply.code(202).send({ ok: true, deploymentId: job.deploymentId });
});

server.get('/build/:deploymentId/status', async (req) => {
  const deploymentId = (req.params as { deploymentId: string }).deploymentId;
  const { state } = await getBuildJobState(deploymentId);
  return { deploymentId, jobState: state };
});

const port = parseInt(process.env.PORT ?? '3001', 10);

async function main() {
  if (process.env.REDIS_URL) {
    startBuildWorker(server.log);
  } else {
    server.log.warn('REDIS_URL not set — builder will start without a local BullMQ worker');
  }

  const shutdown = async (signal: string) => {
    server.log.info({ signal }, 'Shutting down builder');
    await server.close();
    await shutdownBuildQueue();
    process.exit(0);
  };
  process.on('SIGINT', () => void shutdown('SIGINT'));
  process.on('SIGTERM', () => void shutdown('SIGTERM'));

  await server.listen({ port, host: '0.0.0.0' });
  server.log.info(`Builder service running on :${port}`);
}

main().catch((err) => {
  server.log.error(err);
  process.exit(1);
});
