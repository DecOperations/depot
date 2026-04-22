import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { deleteSession } from '@depot/auth';
export async function POST(req: NextRequest) {
  try {
    const token =
      req.cookies.get('depot_session')?.value ??
      req.headers.get('Authorization')?.replace('Bearer ', '');
    if (token) {
      await deleteSession(token);
    }
    const res = NextResponse.json({ data: { ok: true } });
    res.cookies.set('depot_session', '', {
      httpOnly: true,
      path: '/',
      maxAge: 0,
    });
    return res;
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: { message: 'Internal error' } }, { status: 500 });
  }
}
