import { NextResponse } from 'next/server';
import { sql } from 'drizzle-orm';
import { db } from '@depot/db';

export async function GET() {
  try {
    await db.execute(sql`select 1`);
    return NextResponse.json({ ok: true, db: true, ts: Date.now() });
  } catch {
    return NextResponse.json({ ok: false, db: false, ts: Date.now() }, { status: 503 });
  }
}
