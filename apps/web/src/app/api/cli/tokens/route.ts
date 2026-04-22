import { NextRequest, NextResponse } from 'next/server';
import { createCliToken, listCliTokens } from '@depot/auth';
import { getSessionFromRequest } from '@/lib/api-session';
import { z } from 'zod';

export async function GET(req: NextRequest) {
  const session = await getSessionFromRequest(req);
  if (!session) {
    return NextResponse.json({ error: { message: 'Unauthorized' } }, { status: 401 });
  }

  const tokens = await listCliTokens(session.userId);
  return NextResponse.json({ data: { tokens } });
}

const CreateSchema = z.object({
  name: z.string().min(1).max(64).optional(),
});

export async function POST(req: NextRequest) {
  const session = await getSessionFromRequest(req);
  if (!session) {
    return NextResponse.json({ error: { message: 'Unauthorized' } }, { status: 401 });
  }

  const body = CreateSchema.safeParse(await req.json().catch(() => ({})));
  if (!body.success) {
    return NextResponse.json({ error: { message: 'Invalid body' } }, { status: 400 });
  }

  const name = body.data.name ?? 'CLI';
  const token = await createCliToken(session.userId, name);
  return NextResponse.json({ data: { token, name } }, { status: 201 });
}
