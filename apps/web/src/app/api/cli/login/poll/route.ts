import { NextRequest, NextResponse } from 'next/server';
import { getRedis } from '@/lib/redis';

function deviceKey(code: string) {
  return `cli_device:${code}`;
}

export async function GET(req: NextRequest) {
  const code = req.nextUrl.searchParams.get('code')?.trim().toUpperCase();
  if (!code) {
    return NextResponse.json({ error: { message: 'code required' } }, { status: 400 });
  }

  try {
    const redis = getRedis();
    const raw = await redis.get(deviceKey(code));
    if (!raw) {
      return NextResponse.json({ error: { message: 'unknown or expired code' } }, { status: 404 });
    }

    const body = JSON.parse(raw) as { state: string; token?: string };
    if (body.state !== 'done' || !body.token) {
      return NextResponse.json({ error: { message: 'pending' } }, { status: 404 });
    }

    await redis.del(deviceKey(code));

    return NextResponse.json({ data: { token: body.token } });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: { message: 'poll failed' } }, { status: 503 });
  }
}
