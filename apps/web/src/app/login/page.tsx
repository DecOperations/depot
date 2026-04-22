import Link from 'next/link';

export default function LoginPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-surface-0">
      <div className="w-full max-w-sm px-6">
        {/* Logo */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 font-bold text-xl mb-2">
            <span className="w-7 h-7 rounded-lg bg-brand-500 flex items-center justify-center text-sm font-black">X</span>
            depot
          </div>
          <p className="text-sm text-white/40">Deploy with wallet-native ownership</p>
        </div>

        {/* Card */}
        <div className="glass rounded-2xl p-8 space-y-4">
          <h1 className="text-lg font-semibold text-center mb-6">Welcome back</h1>

          {/* GitHub login */}
          <a
            href="/api/auth/github/start"
            className="flex items-center justify-center gap-3 w-full py-2.5 bg-white/10 hover:bg-white/15 border border-white/10 rounded-lg text-sm font-medium transition-colors"
          >
            <GitHubIcon />
            Continue with GitHub
          </a>

          {/* Divider */}
          <div className="flex items-center gap-3 py-2">
            <div className="flex-1 h-px bg-white/5" />
            <span className="text-xs text-white/20">or</span>
            <div className="flex-1 h-px bg-white/5" />
          </div>

          {/* Wallet login */}
          <button className="flex items-center justify-center gap-3 w-full py-2.5 bg-brand-500/10 hover:bg-brand-500/20 border border-brand-500/20 rounded-lg text-sm font-medium text-brand-300 transition-colors">
            <WalletIcon />
            Connect wallet
          </button>

          <p className="text-center text-xs text-white/30 pt-2">
            No account needed — GitHub login creates one automatically
          </p>
        </div>

        <p className="text-center text-xs text-white/20 mt-6">
          By continuing, you agree to our{' '}
          <Link href="/terms" className="underline hover:text-white/40">Terms</Link>
          {' '}and{' '}
          <Link href="/privacy" className="underline hover:text-white/40">Privacy Policy</Link>
        </p>
      </div>
    </div>
  );
}

function GitHubIcon() {
  return (
    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z" />
    </svg>
  );
}

function WalletIcon() {
  return (
    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M20 7H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2z" />
      <path d="M16 3H8L4 7h16l-4-4z" />
      <circle cx="17" cy="14" r="1" fill="currentColor" />
    </svg>
  );
}
