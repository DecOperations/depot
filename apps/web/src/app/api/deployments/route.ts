import { NextRequest, NextResponse } from 'next/server';
import { validateSession } from '@depot/auth';
import { db, deployments, projects, creditLedger } from '@depot/db';
import { eq, and, desc, sql } from 'drizzle-orm';
import { CREDITS, FRAMEWORK_PRESETS } from '@depot/config';
import { generateId } from '@depot/shared';
import { z } from 'zod';

const CreateDeploymentSchema = z.object({
  projectId: z.string(),
  config: z.object({
    buildCommand: z.string().optional(),
    outputDir: z.string().optional(),
    framework: z.string().optional(),
    rootDir: z.string().optional(),
  }).optional(),
  message: z.string().optional(),
  production: z.boolean().optional(),
});

export async function GET(req: NextRequest) {
  const session = await getSession(req);
  if (!session) return unauthorized();

  const { searchParams } = req.nextUrl;
  const projectId = searchParams.get('projectId');
  const limit = Math.min(parseInt(searchParams.get('limit') ?? '20'), 50);

  const conditions = [eq(projects.userId, session.userId)];
  if (projectId) conditions.push(eq(deployments.projectId, projectId));

  const rows = await db
    .select({ deployment: deployments })
    .from(deployments)
    .innerJoin(projects, eq(deployments.projectId, projects.id))
    .where(and(...conditions))
    .orderBy(desc(deployments.createdAt))
    .limit(limit);

  return NextResponse.json({ data: { deployments: rows.map((r) => r.deployment) } });
}

export async function POST(req: NextRequest) {
  const session = await getSession(req);
  if (!session) return unauthorized();

  const body = await req.json();
  const parsed = CreateDeploymentSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: { message: 'Validation error', details: parsed.error.issues } },
      { status: 400 },
    );
  }

  // Check credit balance
  const balance = await getCreditBalance(session.userId);
  if (balance < CREDITS.PER_DEPLOYMENT) {
    return NextResponse.json(
      { error: { message: 'Insufficient credits. Purchase more at /app/credits.' } },
      { status: 402 },
    );
  }

  const [proj] = await db
    .select()
    .from(projects)
    .where(and(eq(projects.id, parsed.data.projectId), eq(projects.userId, session.userId)));

  if (!proj) {
    return NextResponse.json({ error: { message: 'Project not found' } }, { status: 404 });
  }

  const id = generateId('dep');
  const [deployment] = await db
    .insert(deployments)
    .values({
      id,
      projectId: parsed.data.projectId,
      status: 'queued',
      sourceType: 'github',
      costCredits: CREDITS.PER_DEPLOYMENT,
    })
    .returning();

  await db.insert(creditLedger).values({
    id: generateId('crd'),
    userId: session.userId,
    delta: -CREDITS.PER_DEPLOYMENT,
    reason: 'deployment',
    relatedDeploymentId: id,
  });

  const preset = FRAMEWORK_PRESETS[proj.framework];
  const buildPayload = {
    deploymentId: id,
    projectId: proj.id,
    userId: session.userId,
    projectSlug: proj.slug,
    config: {
      framework: parsed.data.config?.framework ?? proj.framework,
      rootDir: parsed.data.config?.rootDir ?? proj.rootDir,
      buildCommand: parsed.data.config?.buildCommand ?? proj.buildCommand ?? preset.buildCommand,
      outputDir: parsed.data.config?.outputDir ?? proj.outputDir ?? preset.outputDir,
      installCommand: preset.installCommand,
    },
    repoUrl: proj.repoUrl,
    commitSha: null as string | null,
    branch: null as string | null,
  };

  const builderOk = await enqueueDeploymentOnBuilder(buildPayload);
  if (!builderOk) {
    await db.update(deployments).set({ status: 'failed' }).where(eq(deployments.id, id));
    await db.insert(creditLedger).values({
      id: generateId('crd'),
      userId: session.userId,
      delta: CREDITS.PER_DEPLOYMENT,
      reason: 'refund',
      relatedDeploymentId: id,
    });
    return NextResponse.json(
      { error: { message: 'Build queue unavailable. Credits refunded.' } },
      { status: 503 },
    );
  }

  return NextResponse.json({ data: { deployment } }, { status: 201 });
}

async function enqueueDeploymentOnBuilder(payload: Record<string, unknown>): Promise<boolean> {
  const base = process.env.BUILDER_URL?.replace(/\/$/, '');
  const secret = process.env.BUILDER_SECRET;
  if (!base || !secret) {
    return false;
  }
  try {
    const res = await fetch(`${base}/build`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-builder-secret': secret,
      },
      body: JSON.stringify(payload),
    });
    return res.ok;
  } catch {
    return false;
  }
}

async function getCreditBalance(userId: string): Promise<number> {
  const [row] = await db
    .select({ total: sql<number>`COALESCE(SUM(delta), 0)` })
    .from(creditLedger)
    .where(eq(creditLedger.userId, userId));
  return row?.total ?? 0;
}

async function getSession(req: NextRequest) {
  const token =
    req.cookies.get('depot_session')?.value ??
    req.headers.get('Authorization')?.replace('Bearer ', '');
  if (!token) return null;
  return validateSession(token);
}

function unauthorized() {
  return NextResponse.json({ error: { message: 'Unauthorized' } }, { status: 401 });
}
