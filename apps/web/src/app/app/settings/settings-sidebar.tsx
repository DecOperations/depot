'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Github, Wallet, User, Terminal, ChevronRight } from 'lucide-react';

const SETTING_TABS = [
  { href: '/app/settings/account', label: 'Account', icon: User },
  { href: '/app/settings/github', label: 'GitHub', icon: Github },
  { href: '/app/settings/wallet', label: 'Wallet', icon: Wallet },
  { href: '/app/settings/tokens', label: 'CLI Tokens', icon: Terminal },
];

export function SettingsSidebar() {
  const pathname = usePathname();
  return (
    <nav className="w-48 shrink-0">
      <ul className="space-y-0.5">
        {SETTING_TABS.map(({ href, label, icon: Icon }) => {
          const active = pathname === href;
          return (
            <li key={href}>
              <Link
                href={href}
                className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors ${
                  active
                    ? 'bg-white/10 text-white'
                    : 'text-white/50 hover:text-white/80 hover:bg-white/5'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                {label}
                <ChevronRight className="w-3 h-3 ml-auto opacity-40" />
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
