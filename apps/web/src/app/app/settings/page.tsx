import Link from 'next/link';

export default function SettingsPage() {
  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">
      <h1 className="text-xl font-semibold">Settings</h1>

      <div className="space-y-3">
        {SETTING_GROUPS.map((group) => (
          <Link
            key={group.href}
            href={group.href}
            className="glass rounded-xl p-5 flex items-center gap-4 hover:bg-white/[0.07] transition-colors group"
          >
            <div className="w-10 h-10 rounded-lg bg-white/5 flex items-center justify-center text-xl shrink-0">
              {group.icon}
            </div>
            <div className="flex-1">
              <div className="font-medium text-sm">{group.title}</div>
              <div className="text-xs text-white/40 mt-0.5">{group.desc}</div>
            </div>
            <svg className="w-4 h-4 text-white/20 group-hover:text-white/50 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </Link>
        ))}
      </div>

      {/* Danger zone */}
      <div className="glass rounded-xl p-5 border border-red-500/10">
        <h3 className="text-sm font-semibold text-red-400 mb-3">Danger zone</h3>
        <div className="flex items-center justify-between">
          <div>
            <div className="text-sm">Delete account</div>
            <div className="text-xs text-white/40 mt-0.5">Permanently remove your account and all data</div>
          </div>
          <button className="px-3 py-1.5 rounded-lg border border-red-500/30 text-red-400 text-xs font-medium hover:bg-red-500/10 transition-colors">
            Delete account
          </button>
        </div>
      </div>
    </div>
  );
}

const SETTING_GROUPS = [
  {
    href: '/app/settings/account',
    icon: '👤',
    title: 'Account',
    desc: 'Name, email, avatar',
  },
  {
    href: '/app/settings/github',
    icon: '🐙',
    title: 'GitHub',
    desc: 'Manage connected GitHub account and repo access',
  },
  {
    href: '/app/settings/wallet',
    icon: '💎',
    title: 'Wallet',
    desc: 'Connect or manage wallet for ownership verification',
  },
  {
    href: '/app/settings/tokens',
    icon: '🔑',
    title: 'CLI tokens',
    desc: 'Manage device tokens for CLI authentication',
  },
];
