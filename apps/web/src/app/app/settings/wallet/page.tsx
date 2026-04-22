'use client';

import { useCallback, useEffect, useState } from 'react';
import { useAccount, useConnect, useDisconnect, useSignMessage } from 'wagmi';
import { SiweMessage } from 'siwe';

type WalletRow = {
  id: string;
  address: string;
  chain: string;
  verifiedAt: string;
};

export default function WalletSettingsPage() {
  const { address, isConnected, chain } = useAccount();
  const { connectors, connect } = useConnect();
  const { disconnect } = useDisconnect();
  const { signMessageAsync } = useSignMessage();
  const [linking, setLinking] = useState(false);
  const [linked, setLinked] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [wallets, setWallets] = useState<WalletRow[]>([]);

  const loadWallets = useCallback(async () => {
    const res = await fetch('/api/auth/wallets');
    if (!res.ok) return;
    const json = (await res.json()) as {
      data: { wallets: Array<{ id: string; address: string; chain: string; verifiedAt: Date }> };
    };
    setWallets(
      json.data.wallets.map((w) => ({
        ...w,
        verifiedAt: new Date(w.verifiedAt).toISOString(),
      })),
    );
  }, []);

  useEffect(() => {
    void loadWallets();
  }, [loadWallets]);

  async function handleLinkWallet() {
    if (!address) return;
    setLinking(true);
    setError(null);
    try {
      const nRes = await fetch('/api/auth/wallet/nonce');
      if (!nRes.ok) throw new Error('Could not start wallet link (nonce)');
      const nJson = (await nRes.json()) as { data: { nonce: string } };
      const nonce = nJson.data.nonce;

      const message = new SiweMessage({
        domain: window.location.host,
        address,
        statement: 'Link this wallet to your depot account',
        uri: window.location.origin,
        version: '1',
        chainId: chain?.id ?? 1,
        nonce,
      });

      const prepared = message.prepareMessage();
      const sig = await signMessageAsync({ message: prepared });

      const res = await fetch('/api/auth/wallet', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: prepared, signature: sig }),
      });

      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error((body as { error?: { message?: string } }).error?.message ?? 'Wallet link failed');
      }
      setLinked(true);
      await loadWallets();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLinking(false);
    }
  }

  async function removeWallet(id: string) {
    const res = await fetch(`/api/auth/wallets/${id}`, { method: 'DELETE' });
    if (!res.ok) return;
    await loadWallets();
  }

  return (
    <div className="max-w-lg mx-auto space-y-6 animate-fade-in">
      <div>
        <h2 className="text-lg font-semibold mb-1">Wallet</h2>
        <p className="text-sm text-white/40">
          Link a wallet to establish cryptographic ownership of your projects.
        </p>
      </div>

      {!isConnected ? (
        <div className="glass rounded-xl p-6 space-y-3">
          <p className="text-sm text-white/60 mb-4">Connect a wallet to continue.</p>
          {connectors.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => connect({ connector: c })}
              className="w-full py-2.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg text-sm font-medium transition-colors"
            >
              {c.name}
            </button>
          ))}
        </div>
      ) : (
        <div className="glass rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-xs text-white/40 mb-1">Connected wallet</div>
              <div className="font-mono text-sm text-brand-400">{address}</div>
              <div className="text-xs text-white/30 mt-1">{chain?.name}</div>
            </div>
            <button
              type="button"
              onClick={() => disconnect()}
              className="text-xs text-white/30 hover:text-white/60 transition-colors"
            >
              Disconnect
            </button>
          </div>

          {linked ? (
            <div className="flex items-center gap-2 text-sm text-green-400">
              <span>✓</span> Wallet linked to your account
            </div>
          ) : (
            <button
              type="button"
              onClick={() => void handleLinkWallet()}
              disabled={linking}
              className="w-full py-2.5 bg-brand-500 hover:bg-brand-400 disabled:opacity-50 text-white font-semibold rounded-lg text-sm transition-colors"
            >
              {linking ? 'Sign message in wallet...' : 'Link wallet to account'}
            </button>
          )}

          {error && <p className="text-xs text-red-400">{error}</p>}
        </div>
      )}

      {wallets.length > 0 && (
        <div className="glass rounded-xl p-6 space-y-3">
          <h3 className="text-sm font-semibold">Linked wallets</h3>
          <ul className="space-y-2">
            {wallets.map((w) => (
              <li
                key={w.id}
                className="flex items-center justify-between gap-2 text-sm bg-white/[0.03] rounded-lg px-3 py-2 border border-white/5"
              >
                <span className="font-mono text-xs text-white/70 truncate">{w.address}</span>
                <button
                  type="button"
                  onClick={() => void removeWallet(w.id)}
                  className="text-xs text-red-400/80 hover:text-red-400 shrink-0"
                >
                  Remove
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="text-xs text-white/30 space-y-1">
        <p>Wallet linking uses Sign-In with Ethereum (SIWE) — no tokens or permissions are granted.</p>
        <p>Your wallet address becomes an ownership proof for your projects.</p>
      </div>
    </div>
  );
}
