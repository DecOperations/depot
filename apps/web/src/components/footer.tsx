import Link from 'next/link';

export function Footer() {
  return (
    <footer className="border-t border-white/5 py-12 mt-auto">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-12">
          <div>
            <div className="font-bold text-lg mb-4 flex items-center gap-2">
              <span className="w-5 h-5 rounded bg-brand-500 flex items-center justify-center text-xs font-black">X</span>
              depot
            </div>
            <p className="text-xs text-white/40 leading-relaxed">
              Deploy modern apps with wallet-native ownership.
            </p>
          </div>
          {FOOTER_LINKS.map((col) => (
            <div key={col.title}>
              <h4 className="text-xs font-semibold text-white/40 uppercase tracking-widest mb-4">
                {col.title}
              </h4>
              <ul className="space-y-2.5">
                {col.links.map((l) => (
                  <li key={l.label}>
                    <Link
                      href={l.href}
                      className="text-sm text-white/60 hover:text-white transition-colors"
                    >
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="border-t border-white/5 pt-6 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-white/30">
          <span>© {new Date().getFullYear()} depot. All rights reserved.</span>
          <div className="flex items-center gap-4">
            <Link href="/privacy" className="hover:text-white/60 transition-colors">Privacy</Link>
            <Link href="/terms" className="hover:text-white/60 transition-colors">Terms</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

const FOOTER_LINKS = [
  {
    title: 'Product',
    links: [
      { label: 'Features', href: '/features' },
      { label: 'Pricing', href: '/pricing' },
      { label: 'Changelog', href: '/changelog' },
    ],
  },
  {
    title: 'Docs',
    links: [
      { label: 'Getting started', href: '/docs' },
      { label: 'CLI reference', href: '/docs/cli' },
      { label: 'depot.json', href: '/docs/config' },
      { label: 'API', href: '/docs/api' },
    ],
  },
  {
    title: 'Company',
    links: [
      { label: 'GitHub', href: 'https://github.com/depot-dev/depot' },
      { label: 'Twitter', href: 'https://twitter.com/depot_dev' },
    ],
  },
];
