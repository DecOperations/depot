import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { generateSiweNonce } from '@depot/auth';
import { getSessionFromRequest } from '@/lib/api-session';
import { getRedis } from '@/lib/redis';

const TTL_SEC = 10 * 60;

function nonceKey(userId: string) {
  return `siwe_nonce:${userId}`;
}

export async function GET(req: NextRequest) {
  const session = await getSessionFromRequest(req);
  if (!session) {
    return NextResponse.json({ error: { message: 'Unauthorized' } }, { status: 401 });
  }

  try {
    const nonce = generateSiweNonce();
    const redis = getRedis();
    await redis.setex(nonceKey(session.userId), TTL_SEC, nonce);
    return NextResponse.json({ data: { nonce } });
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { error: { message: 'Nonce store unavailable (check REDIS_URL)' } },
      { status: 503 },
    );
  }
}
