import { NextRequest, NextResponse } from 'next/server';
import { validateSession } from '@depot/auth';
import { db, projects } from '@depot/db';
import { desc, eq } from 'drizzle-orm';
import { generateId, slugify } from '@depot/shared';
import { z } from 'zod';

const CreateProjectSchema = z.object({
  name: z.string().min(1).max(64),
  repoUrl: z.string().url().optional(),
  framework: z.string().optional(),
  rootDir: z.string().optional(),
  buildCommand: z.string().optional(),
  outputDir: z.string().optional(),
});

export async function GET(req: NextRequest) {
  const session = await getSession(req);
  if (!session) return unauthorized();

  const userProjects = await db
    .select()
    .from(projects)
    .where(eq(projects.userId, session.userId))
    .orderBy(desc(projects.updatedAt));

  return NextResponse.json({ data: { projects: userProjects } });
}

export async function POST(req: NextRequest) {
  const session = await getSession(req);
  if (!session) return unauthorized();

  const body = await req.json();
  const parsed = CreateProjectSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: { message: 'Validation error', details: parsed.error.issues } },
      { status: 400 },
    );
  }

  const { name, repoUrl, framework, rootDir, buildCommand, outputDir } = parsed.data;
  const slug = slugify(name);
  const id = generateId('proj');

  const [project] = await db
    .insert(projects)
    .values({
      id,
      userId: session.userId,
      name,
      slug,
      repoUrl: repoUrl ?? null,
      framework: (framework as 'vite') ?? 'unknown',
      rootDir: rootDir ?? '.',
      buildCommand: buildCommand ?? null,
      outputDir: outputDir ?? null,
    })
    .returning();

  return NextResponse.json({ data: { project } }, { status: 201 });
}

// ── Helpers ───────────────────────────────────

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
