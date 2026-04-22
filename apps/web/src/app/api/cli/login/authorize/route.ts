import { NextRequest, NextResponse } from 'next/server';
import { createCliToken } from '@depot/auth';
import { getSessionFromRequest } from '@/lib/api-session';
import { getRedis } from '@/lib/redis';
import { z } from 'zod';

const BodySchema = z.object({
  code: z.string().min(4).max(32),
});

function deviceKey(code: string) {
  return `cli_device:${code}`;
}

export async function POST(req: NextRequest) {
  const session = await getSessionFromRequest(req);
  if (!session) {
    return NextResponse.json({ error: { message: 'Unauthorized' } }, { status: 401 });
  }

  const parsed = BodySchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: { message: 'Invalid body' } }, { status: 400 });
  }

  const code = parsed.data.code.trim().toUpperCase();

  try {
    const redis = getRedis();
    const raw = await redis.get(deviceKey(code));
    if (!raw) {
      return NextResponse.json({ error: { message: 'Invalid or expired code' } }, { status: 404 });
    }

    const body = JSON.parse(raw) as { state: string };
    if (body.state !== 'pending') {
      return NextResponse.json({ error: { message: 'Code already used' } }, { status: 409 });
    }

    const token = await createCliToken(session.userId, 'CLI device login');
    await redis.setex(
      deviceKey(code),
      5 * 60,
      JSON.stringify({ state: 'done', token }),
    );

    return NextResponse.json({ data: { ok: true } });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: { message: 'Authorize failed' } }, { status: 503 });
  }
}
