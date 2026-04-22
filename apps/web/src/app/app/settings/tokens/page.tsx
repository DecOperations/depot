import { listCliTokens } from '@depot/auth';
import { requireSession } from '@/lib/auth';
import { TokensClient, type TokenRow } from './tokens-client';

export default async function TokensPage() {
  const session = await requireSession();
  const rows = await listCliTokens(session.userId);
  const initial: TokenRow[] = rows.map((t) => ({
    id: t.id,
    name: t.name,
    lastUsedAt: t.lastUsedAt ? t.lastUsedAt.toISOString() : null,
    createdAt: t.createdAt.toISOString(),
  }));
  return <TokensClient initialTokens={initial} />;
}
