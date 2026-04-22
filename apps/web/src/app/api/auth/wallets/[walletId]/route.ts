import { NextRequest, NextResponse } from 'next/server';
import { deleteWallet } from '@depot/auth';
import { getSessionFromRequest } from '@/lib/api-session';

export async function DELETE(
  req: NextRequest,
  ctx: { params: Promise<{ walletId: string }> },
) {
  const session = await getSessionFromRequest(req);
  if (!session) {
    return NextResponse.json({ error: { message: 'Unauthorized' } }, { status: 401 });
  }
  const { walletId } = await ctx.params;
  const ok = await deleteWallet(session.userId, walletId);
  if (!ok) {
    return NextResponse.json({ error: { message: 'Not found' } }, { status: 404 });
  }
  return NextResponse.json({ data: { ok: true } });
}
