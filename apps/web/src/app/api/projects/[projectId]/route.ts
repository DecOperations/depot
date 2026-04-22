import { NextRequest, NextResponse } from 'next/server';
import { creditLedger, db, deployments, projects } from '@depot/db';
import { and, eq, inArray } from 'drizzle-orm';
import { z } from 'zod';
import { getSessionFromRequest } from '@/lib/api-session';

const UpdateProjectSchema = z.object({
  name: z.string().min(1).max(64).optional(),
  repoUrl: z.string().url().nullable().optional(),
  framework: z.string().optional(),
  rootDir: z.string().optional(),
  buildCommand: z.string().nullable().optional(),
  outputDir: z.string().nullable().optional(),
  productionDeploymentId: z.string().nullable().optional(),
});

export async function GET(
  req: NextRequest,
  ctx: { params: Promise<{ projectId: string }> },
) {
  try {
    const session = await getSessionFromRequest(req);
    if (!session) return unauthorized();

    const { projectId } = await ctx.params;
    const [project] = await db
      .select()
      .from(projects)
      .where(and(eq(projects.id, projectId), eq(projects.userId, session.userId)))
      .limit(1);

    if (!project) {
      return NextResponse.json({ error: { message: 'Not found' } }, { status: 404 });
    }
    return NextResponse.json({ data: { project } });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: { message: 'Internal error' } }, { status: 500 });
  }
}

export async function PATCH(
  req: NextRequest,
  ctx: { params: Promise<{ projectId: string }> },
) {
  try {
    const session = await getSessionFromRequest(req);
    if (!session) return unauthorized();

    const { projectId } = await ctx.params;
    const body = await req.json();
    const parsed = UpdateProjectSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: { message: 'Validation error', details: parsed.error.issues } },
        { status: 400 },
      );
    }

    const [existing] = await db
      .select()
      .from(projects)
      .where(and(eq(projects.id, projectId), eq(projects.userId, session.userId)))
      .limit(1);

    if (!existing) {
      return NextResponse.json({ error: { message: 'Not found' } }, { status: 404 });
    }

    const d = parsed.data;
    const [project] = await db
      .update(projects)
      .set({
        ...(d.name !== undefined ? { name: d.name } : {}),
        ...(d.repoUrl !== undefined ? { repoUrl: d.repoUrl } : {}),
        ...(d.framework !== undefined
          ? { framework: d.framework as (typeof existing)['framework'] }
          : {}),
        ...(d.rootDir !== undefined ? { rootDir: d.rootDir } : {}),
        ...(d.buildCommand !== undefined ? { buildCommand: d.buildCommand } : {}),
        ...(d.outputDir !== undefined ? { outputDir: d.outputDir } : {}),
        ...(d.productionDeploymentId !== undefined
          ? { productionDeploymentId: d.productionDeploymentId }
          : {}),
        updatedAt: new Date(),
      })
      .where(eq(projects.id, projectId))
      .returning();

    return NextResponse.json({ data: { project } });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: { message: 'Internal error' } }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  ctx: { params: Promise<{ projectId: string }> },
) {
  try {
    const session = await getSessionFromRequest(req);
    if (!session) return unauthorized();

    const { projectId } = await ctx.params;
    const [existing] = await db
      .select()
      .from(projects)
      .where(and(eq(projects.id, projectId), eq(projects.userId, session.userId)))
      .limit(1);

    if (!existing) {
      return NextResponse.json({ error: { message: 'Not found' } }, { status: 404 });
    }

    const depRows = await db
      .select({ id: deployments.id })
      .from(deployments)
      .where(eq(deployments.projectId, projectId));
    const depIds = depRows.map((r) => r.id);
    if (depIds.length > 0) {
      await db
        .update(creditLedger)
        .set({ relatedDeploymentId: null })
        .where(inArray(creditLedger.relatedDeploymentId, depIds));
    }
    await db.delete(deployments).where(eq(deployments.projectId, projectId));
    await db.delete(projects).where(eq(projects.id, projectId));

    return NextResponse.json({ data: { ok: true } });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: { message: 'Internal error' } }, { status: 500 });
  }
}

function unauthorized() {
  return NextResponse.json({ error: { message: 'Unauthorized' } }, { status: 401 });
}
