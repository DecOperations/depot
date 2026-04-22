'use client';

import Image from 'next/image';
import { Bell, Wallet } from 'lucide-react';
import { useAccount } from 'wagmi';
import { formatCredits } from '@depot/shared';

export type HeaderUser = {
  name: string;
  email: string | null;
  avatarUrl: string | null;
};

export function AppHeader({
  user,
  creditBalance,
}: {
  user: HeaderUser | null;
  creditBalance: number;
}) {
  const { address, isConnected } = useAccount();

  const initials =
    user?.name
      ?.split(/\s+/)
      .map((s) => s[0])
      .join('')
      .slice(0, 2)
      .toUpperCase() ?? 'U';

  return (
    <header className="h-14 border-b border-white/5 flex items-center justify-between px-6 gap-3 shrink-0">
      <div className="text-xs text-white/40">
        <span className="text-white/70 font-medium tabular-nums">{formatCredits(creditBalance)}</span> credits
      </div>
      <div className="flex items-center gap-3">
        {isConnected ? (
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-green-500/10 border border-green-500/20 text-xs text-green-400">
            <span className="w-1.5 h-1.5 rounded-full bg-green-400" />
            {address?.slice(0, 6)}...{address?.slice(-4)}
          </div>
        ) : (
          <button
            type="button"
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-xs text-white/60 transition-colors"
          >
            <Wallet className="w-3.5 h-3.5" />
            Connect wallet
          </button>
        )}

        <button
          type="button"
          className="w-8 h-8 rounded-lg bg-white/5 hover:bg-white/10 flex items-center justify-center text-white/40 hover:text-white/70 transition-colors"
        >
          <Bell className="w-4 h-4" />
        </button>

        <div
          className="relative w-8 h-8 rounded-full bg-brand-500/30 border border-brand-500/40 flex items-center justify-center text-xs font-bold text-brand-400 overflow-hidden"
          title={user?.email ?? user?.name ?? undefined}
        >
          {user?.avatarUrl ? (
            <Image src={user.avatarUrl} alt="" fill className="object-cover" sizes="32px" />
          ) : (
            initials
          )}
        </div>
      </div>
    </header>
  );
}
