import { NextRequest, NextResponse } from 'next/server';
import { db, deployments, projects } from '@depot/db';
import { and, eq } from 'drizzle-orm';
import { getWorm } from '@/lib/worm';
import { getSessionFromRequest } from '@/lib/api-session';

export async function GET(
  req: NextRequest,
  ctx: { params: Promise<{ deploymentId: string }> },
) {
  try {
    const session = await getSessionFromRequest(req);
    if (!session) {
      return NextResponse.json({ error: { message: 'Unauthorized' } }, { status: 401 });
    }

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

    const logPath = row.deployment.logPath;
    if (!logPath) {
      return new NextResponse('', { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
    }

    const worm = getWorm();
    let text = '';
    try {
      text = await worm.getText(logPath);
    } catch {
      text = '';
    }
    return new NextResponse(text, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: { message: 'Internal error' } }, { status: 500 });
  }
}
