import { NextRequest, NextResponse } from 'next/server';
import { listWallets } from '@depot/auth';
import { getSessionFromRequest } from '@/lib/api-session';

export async function GET(req: NextRequest) {
  const session = await getSessionFromRequest(req);
  if (!session) {
    return NextResponse.json({ error: { message: 'Unauthorized' } }, { status: 401 });
  }
  const wallets = await listWallets(session.userId);
  return NextResponse.json({ data: { wallets } });
}
