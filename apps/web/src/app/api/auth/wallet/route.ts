import { NextRequest, NextResponse } from 'next/server';
import { SiweMessage } from 'siwe';
import { verifySiweMessage, linkWallet } from '@depot/auth';
import { validateSession } from '@depot/auth';
import { getRedis } from '@/lib/redis';

function nonceKey(userId: string) {
  return `siwe_nonce:${userId}`;
}

export async function POST(req: NextRequest) {
  const sessionToken = req.cookies.get('depot_session')?.value;
  if (!sessionToken) {
    return NextResponse.json({ error: { message: 'Unauthorized' } }, { status: 401 });
  }

  const session = await validateSession(sessionToken);
  if (!session) {
    return NextResponse.json({ error: { message: 'Invalid session' } }, { status: 401 });
  }

  try {
    const { message, signature } = (await req.json()) as {
      message: string;
      signature: string;
    };

    const parsed = new SiweMessage(message);
    const redis = getRedis();
    const expected = await redis.get(nonceKey(session.userId));
    if (!expected || expected !== parsed.nonce) {
      return NextResponse.json({ error: { message: 'Invalid or expired nonce' } }, { status: 400 });
    }

    const { address, chainId } = await verifySiweMessage(message, signature);
    await redis.del(nonceKey(session.userId));
    await linkWallet(session.userId, address);

    return NextResponse.json({ data: { address, chainId } });
  } catch (err) {
    return NextResponse.json(
      { error: { message: (err as Error).message } },
      { status: 400 },
    );
  }
}
