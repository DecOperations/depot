import { NextRequest, NextResponse } from 'next/server';
import { db, deployments, projects } from '@depot/db';
import { and, eq } from 'drizzle-orm';
import { getSessionFromRequest } from '@/lib/api-session';

export async function GET(
  req: NextRequest,
  ctx: { params: Promise<{ deploymentId: string }> },
) {
  try {
    const session = await getSessionFromRequest(req);
    if (!session) return unauthorized();

    const { deploymentId } = await ctx.params;
    const [row] = await db
      .select({ deployment: deployments })
      .from(deployments)
      .innerJoin(projects, eq(deployments.projectId, projects.id))
      .where(and(eq(deployments.id, deploymentId), eq(projects.userId, session.userId)))
      .limit(1);

    if (!row) {
      return NextResponse.json({ error: { message: 'Not found' } }, { status: 404 });
    }
    return NextResponse.json({ data: { deployment: row.deployment } });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: { message: 'Internal error' } }, { status: 500 });
  }
}

function unauthorized() {
  return NextResponse.json({ error: { message: 'Unauthorized' } }, { status: 401 });
}
