import { NextRequest, NextResponse } from 'next/server';
import { deleteCliToken } from '@depot/auth';
import { getSessionFromRequest } from '@/lib/api-session';

export async function DELETE(
  req: NextRequest,
  ctx: { params: Promise<{ tokenId: string }> },
) {
  const session = await getSessionFromRequest(req);
  if (!session) {
    return NextResponse.json({ error: { message: 'Unauthorized' } }, { status: 401 });
  }

  const { tokenId } = await ctx.params;
  const ok = await deleteCliToken(session.userId, tokenId);
  if (!ok) {
    return NextResponse.json({ error: { message: 'Not found' } }, { status: 404 });
  }
  return NextResponse.json({ data: { ok: true } });
}
