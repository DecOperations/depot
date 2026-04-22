import Link from 'next/link';
import { randomBytes } from 'crypto';
import { buildGitHubAuthorizeUrl } from '@/lib/github-oauth-web';

export default async function SignupPage({
  searchParams,
}: {
  searchParams: Promise<{ plan?: string }>;
}) {
  const sp = await searchParams;
  const state = randomBytes(16).toString('hex');
  const githubUrl = buildGitHubAuthorizeUrl(state);
  const plan = sp.plan;

  return (
    <div className="min-h-screen bg-surface-0 flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        {/* Logo */}
        <div className="text-center mb-10">
          <Link href="/" className="inline-flex items-center gap-2 font-bold text-xl">
            <span className="w-7 h-7 rounded-md bg-brand-500 flex items-center justify-center text-sm font-black">
              X
            </span>
            depot
          </Link>
          <p className="mt-3 text-sm text-white/50">Create your account</p>
          {plan && (
            <p className="mt-1.5 text-xs text-brand-400">
              You selected the <strong className="capitalize">{plan}</strong> plan
            </p>
          )}
        </div>

        {/* Free tier badge */}
        <div className="mb-5 px-4 py-3 rounded-lg bg-green-500/10 border border-green-500/20 text-sm text-green-400 text-center">
          🎉 Start with <strong>100 free credits</strong> — no credit card required
        </div>

        <div className="glass rounded-xl p-8 space-y-4">
          <a
            href={githubUrl}
            className="flex items-center justify-center gap-3 w-full px-4 py-3 bg-white text-black rounded-lg text-sm font-bold hover:bg-white/90 transition-colors"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z" />
            </svg>
            Sign up with GitHub
          </a>

          <p className="text-center text-xs text-white/30 leading-relaxed">
            By signing up you agree to our{' '}
            <Link href="/terms" className="text-white/50 hover:text-white/80">Terms</Link>{' '}
            and{' '}
            <Link href="/privacy" className="text-white/50 hover:text-white/80">Privacy Policy</Link>
          </p>
        </div>

        <p className="mt-6 text-center text-xs text-white/30">
          Already have an account?{' '}
          <Link href="/login" className="text-brand-400 hover:text-brand-300 transition-colors">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
