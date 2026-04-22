'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  FolderOpen,
  CreditCard,
  Settings,
  Terminal,
  ChevronRight,
} from 'lucide-react';

const NAV = [
  { href: '/app', label: 'Overview', icon: LayoutDashboard, exact: true },
  { href: '/app/projects', label: 'Projects', icon: FolderOpen },
  { href: '/app/credits', label: 'Credits', icon: CreditCard },
  { href: '/app/settings', label: 'Settings', icon: Settings },
];

export function AppSidebar() {
  const pathname = usePathname();

  const isActive = (href: string, exact?: boolean) =>
    exact ? pathname === href : pathname.startsWith(href);

  return (
    <aside className="w-56 flex flex-col border-r border-white/5 bg-surface-1 shrink-0">
      {/* Logo */}
      <div className="h-14 flex items-center px-5 border-b border-white/5">
        <Link href="/app" className="flex items-center gap-2 font-bold">
          <span className="w-5 h-5 rounded bg-brand-500 flex items-center justify-center text-xs font-black">X</span>
          depot
        </Link>
      </div>

      {/* Nav */}
      <nav className="flex-1 py-4 px-3 space-y-0.5">
        {NAV.map(({ href, label, icon: Icon, exact }) => {
          const active = isActive(href, exact);
          return (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors ${
                active
                  ? 'bg-white/10 text-white'
                  : 'text-white/50 hover:text-white/80 hover:bg-white/5'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              {label}
            </Link>
          );
        })}
      </nav>

      {/* CLI hint */}
      <div className="p-3 border-t border-white/5">
        <Link
          href="/docs/cli"
          className="flex items-center gap-2 px-3 py-2 rounded-lg text-xs text-white/30 hover:text-white/60 hover:bg-white/5 transition-colors"
        >
          <Terminal className="w-3.5 h-3.5" />
          CLI docs
          <ChevronRight className="w-3 h-3 ml-auto" />
        </Link>
      </div>
    </aside>
  );
}
