import { NextRequest, NextResponse } from 'next/server';
import { randomBytes } from 'node:crypto';
import { getRedis } from '@/lib/redis';

const TTL_SEC = 15 * 60;

function deviceKey(code: string) {
  return `cli_device:${code}`;
}

export async function POST(_req: NextRequest) {
  try {
    const code = randomBytes(4).toString('hex').toUpperCase();
    const redis = getRedis();
    await redis.setex(
      deviceKey(code),
      TTL_SEC,
      JSON.stringify({ state: 'pending' as const }),
    );

    const base = process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000';

    return NextResponse.json({
      data: {
        code,
        verificationUrl: `${base}/cli/auth?code=${encodeURIComponent(code)}`,
        expiresIn: TTL_SEC,
      },
    });
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { error: { message: 'Device login unavailable (check REDIS_URL)' } },
      { status: 503 },
    );
  }
}
