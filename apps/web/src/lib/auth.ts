import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { validateSession } from '@depot/auth';
import { db, creditLedger } from '@depot/db';
import { eq, sql } from 'drizzle-orm';

export async function getSessionToken(): Promise<string | null> {
  return (await cookies()).get('depot_session')?.value ?? null;
}

export async function getOptionalSession(): Promise<{ userId: string } | null> {
  const token = await getSessionToken();
  if (!token) return null;
  return validateSession(token);
}

export async function requireSession(): Promise<{ userId: string }> {
  const session = await getOptionalSession();
  if (!session) redirect('/login');
  return session;
}

export async function getCreditBalance(userId: string): Promise<number> {
  const [row] = await db
    .select({ total: sql<number>`COALESCE(SUM(delta), 0)` })
    .from(creditLedger)
    .where(eq(creditLedger.userId, userId));
  return row?.total ?? 0;
}
