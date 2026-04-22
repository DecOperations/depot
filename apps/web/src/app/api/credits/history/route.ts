import { NextRequest, NextResponse } from 'next/server';
import { db, creditLedger } from '@depot/db';
import { desc, eq } from 'drizzle-orm';
import { getSessionFromRequest } from '@/lib/api-session';

export async function GET(req: NextRequest) {
  try {
    const session = await getSessionFromRequest(req);
    if (!session) {
      return NextResponse.json({ error: { message: 'Unauthorized' } }, { status: 401 });
    }
    const limit = Math.min(
      parseInt(req.nextUrl.searchParams.get('limit') ?? '20', 10),
      100,
    );
    const entries = await db
      .select()
      .from(creditLedger)
      .where(eq(creditLedger.userId, session.userId))
      .orderBy(desc(creditLedger.createdAt))
      .limit(limit);
    return NextResponse.json({ data: { entries } });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: { message: 'Internal error' } }, { status: 500 });
  }
}
