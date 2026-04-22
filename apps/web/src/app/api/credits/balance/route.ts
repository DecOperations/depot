import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { db, creditLedger } from '@depot/db';
import { eq, sql } from 'drizzle-orm';
import { getSessionFromRequest } from '@/lib/api-session';

export async function GET(req: NextRequest) {
  try {
    const session = await getSessionFromRequest(req);
    if (!session) {
      return NextResponse.json({ error: { message: 'Unauthorized' } }, { status: 401 });
    }
    const [row] = await db
      .select({ total: sql<number>`COALESCE(SUM(delta), 0)` })
      .from(creditLedger)
      .where(eq(creditLedger.userId, session.userId));
    const balance = row?.total ?? 0;
    return NextResponse.json({ data: { balance } });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: { message: 'Internal error' } }, { status: 500 });
  }
}
