import { NextRequest, NextResponse } from 'next/server';
import { db, projects } from '@depot/db';
import { and, eq } from 'drizzle-orm';
import { wormPaths } from '@/lib/worm-paths';
import { getSessionFromRequest } from '@/lib/api-session';

export async function GET(req: NextRequest) {
  try {
    const session = await getSessionFromRequest(req);
    if (!session) {
      return NextResponse.json({ error: { message: 'Unauthorized' } }, { status: 401 });
    }
    const slug = req.nextUrl.searchParams.get('slug');
    if (!slug) {
      return NextResponse.json({ error: { message: 'Missing slug' } }, { status: 400 });
    }
    const [project] = await db
      .select()
      .from(projects)
      .where(and(eq(projects.slug, slug), eq(projects.userId, session.userId)))
      .limit(1);
    if (!project) {
      return NextResponse.json({ error: { message: 'Not found' } }, { status: 404 });
    }
    const prefix = wormPaths.projectPrefix(session.userId, project.slug);
    const namespace = {
      projectSlug: project.slug,
      prefix,
      bucket: process.env.S3_BUCKET ?? 'depot',
    };
    return NextResponse.json({ data: { namespace } });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: { message: 'Internal error' } }, { status: 500 });
  }
}
