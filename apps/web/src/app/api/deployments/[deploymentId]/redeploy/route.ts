import { NextRequest, NextResponse } from 'next/server';
import { db, deployments, projects, creditLedger } from '@depot/db';
import { and, eq, sql } from 'drizzle-orm';
import { generateId } from '@depot/shared';
import { CREDITS } from '@depot/config';
import { getSessionFromRequest } from '@/lib/api-session';

export async function POST(
  req: NextRequest,
  ctx: { params: Promise<{ deploymentId: string }> },
) {
  try {
    const session = await getSessionFromRequest(req);
    if (!session) return unauthorized();

    const { deploymentId } = await ctx.params;
    const [row] = await db
      .select({ deployment: deployments, project: projects })
      .from(deployments)
      .innerJoin(projects, eq(deployments.projectId, projects.id))
      .where(and(eq(deployments.id, deploymentId), eq(projects.userId, session.userId)))
      .limit(1);

    if (!row) {
      return NextResponse.json({ error: { message: 'Not found' } }, { status: 404 });
    }

    const balanceRow = await db
      .select({ total: sql<number>`COALESCE(SUM(delta), 0)` })
      .from(creditLedger)
      .where(eq(creditLedger.userId, session.userId));
    const balance = balanceRow[0]?.total ?? 0;
    if (balance < CREDITS.PER_DEPLOYMENT) {
      return NextResponse.json({ error: { message: 'Insufficient credits' } }, { status: 402 });
    }

    const id = generateId('dep');
    const [deployment] = await db
      .insert(deployments)
      .values({
        id,
        projectId: row.project.id,
        status: 'queued',
        sourceType: row.deployment.sourceType,
        branch: row.deployment.branch,
        commitSha: row.deployment.commitSha,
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

    return NextResponse.json({ data: { deployment } }, { status: 201 });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: { message: 'Internal error' } }, { status: 500 });
  }
}

function unauthorized() {
  return NextResponse.json({ error: { message: 'Unauthorized' } }, { status: 401 });
}
