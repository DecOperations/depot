'use client';

import { useState } from 'react';
import { Terminal, Copy, Trash2, Plus } from 'lucide-react';

export type TokenRow = {
  id: string;
  name: string;
  lastUsedAt: string | null;
  createdAt: string;
};

function formatAgo(iso: string | null): string {
  if (!iso) return 'never';
  const d = new Date(iso);
  const sec = Math.round((Date.now() - d.getTime()) / 1000);
  if (sec < 60) return 'just now';
  const m = Math.round(sec / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.round(m / 60);
  if (h < 48) return `${h}h ago`;
  return d.toLocaleDateString();
}

export function TokensClient({ initialTokens }: { initialTokens: TokenRow[] }) {
  const [tokens, setTokens] = useState(initialTokens);
  const [newToken, setNewToken] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function refresh() {
    const res = await fetch('/api/cli/tokens');
    if (!res.ok) return;
    const json = (await res.json()) as {
      data: { tokens: Array<{ id: string; name: string; lastUsedAt: string | null; createdAt: string }> };
    };
    setTokens(json.data.tokens);
  }

  async function createToken() {
    setBusy(true);
    setNewToken(null);
    try {
      const res = await fetch('/api/cli/tokens', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: 'CLI' }),
      });
      const json = (await res.json()) as { data?: { token: string }; error?: { message?: string } };
      if (!res.ok) throw new Error(json.error?.message ?? 'Create failed');
      setNewToken(json.data?.token ?? null);
      await refresh();
    } catch (e) {
      console.error(e);
    } finally {
      setBusy(false);
    }
  }

  async function removeToken(id: string) {
    const res = await fetch(`/api/cli/tokens/${id}`, { method: 'DELETE' });
    if (!res.ok) return;
    await refresh();
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <section className="glass rounded-xl p-6">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="text-sm font-semibold">CLI Tokens</h2>
            <p className="text-xs text-white/40 mt-0.5">
              Used by the depot CLI to authenticate from your terminal.
            </p>
          </div>
          <button
            type="button"
            disabled={busy}
            onClick={() => void createToken()}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-brand-500 hover:bg-brand-400 text-white text-sm font-medium rounded-lg transition-colors disabled:opacity-50"
          >
            <Plus className="w-3.5 h-3.5" />
            New token
          </button>
        </div>

        {newToken && (
          <div className="mb-4 p-3 rounded-lg bg-amber-500/10 border border-amber-500/20 text-xs text-amber-200">
            <p className="font-semibold mb-1">Copy this token now — it will not be shown again.</p>
            <code className="break-all block select-all">{newToken}</code>
          </div>
        )}

        <div className="space-y-2">
          {tokens.length === 0 ? (
            <p className="text-sm text-white/40 py-4">No tokens yet.</p>
          ) : (
            tokens.map((t) => (
              <div
                key={t.id}
                className="flex items-center gap-4 px-4 py-3 bg-white/[0.03] rounded-lg border border-white/5"
              >
                <Terminal className="w-4 h-4 text-white/30 shrink-0" />
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium">{t.name}</div>
                  <div className="text-xs text-white/30">
                    Created {new Date(t.createdAt).toLocaleDateString()} · Last used{' '}
                    {formatAgo(t.lastUsedAt)}
                  </div>
                </div>
                <button
                  type="button"
                  className="p-1.5 rounded hover:bg-white/10 text-white/30 hover:text-white/60 transition-colors"
                  title="Copy id"
                  onClick={() => void navigator.clipboard.writeText(t.id)}
                >
                  <Copy className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => void removeToken(t.id)}
                  className="p-1.5 rounded hover:bg-red-500/10 text-white/30 hover:text-red-400 transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))
          )}
        </div>
      </section>

      <section className="glass rounded-xl p-6">
        <h2 className="text-sm font-semibold mb-4">Quick start</h2>
        <div className="terminal text-xs space-y-1">
          <p>
            <span className="text-white/30"># Install CLI</span>
          </p>
          <p>
            <span className="text-white/30">$</span> npm install -g @depot/cli
          </p>
          <p className="mt-2">
            <span className="text-white/30"># Login (opens browser)</span>
          </p>
          <p>
            <span className="text-white/30">$</span> depot login
          </p>
          <p className="mt-2">
            <span className="text-white/30"># Deploy your project</span>
          </p>
          <p>
            <span className="text-white/30">$</span> depot deploy
          </p>
        </div>
      </section>
    </div>
  );
}
