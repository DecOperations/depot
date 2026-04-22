import Link from 'next/link';

export function NavBar() {
  return (
    <nav className="fixed top-0 inset-x-0 z-50 border-b border-white/5 bg-surface-0/80 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-6 h-14 flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 font-bold text-lg tracking-tight">
          <span className="w-6 h-6 rounded bg-brand-500 flex items-center justify-center text-xs font-black">X</span>
          depot
        </Link>

        {/* Links */}
        <div className="hidden md:flex items-center gap-6 text-sm text-white/60">
          <Link href="/features" className="hover:text-white transition-colors">Features</Link>
          <Link href="/pricing" className="hover:text-white transition-colors">Pricing</Link>
          <Link href="/docs" className="hover:text-white transition-colors">Docs</Link>
        </div>

        {/* CTA */}
        <div className="flex items-center gap-3">
          <Link href="/login" className="text-sm text-white/60 hover:text-white transition-colors">
            Sign in
          </Link>
          <Link
            href="/signup"
            className="px-4 py-1.5 bg-white text-black text-sm font-semibold rounded-md hover:bg-white/90 transition-colors"
          >
            Get started
          </Link>
        </div>
      </div>
    </nav>
  );
}
