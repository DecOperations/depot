import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { getUserById } from '@depot/auth';
import { getSessionFromRequest } from '@/lib/api-session';

export async function GET(req: NextRequest) {
  try {
    const session = await getSessionFromRequest(req);
    if (!session) {
      return NextResponse.json({ error: { message: 'Unauthorized' } }, { status: 401 });
    }
    const user = await getUserById(session.userId);
    if (!user) {
      return NextResponse.json({ error: { message: 'User not found' } }, { status: 404 });
    }
    return NextResponse.json({
      data: {
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          avatarUrl: user.avatarUrl,
          createdAt: user.createdAt,
        },
      },
    });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: { message: 'Internal error' } }, { status: 500 });
  }
}
