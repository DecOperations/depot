// ── Feature Grid ──────────────────────────────

const FEATURES = [
  {
    icon: '⚡',
    title: 'Static-first deploys',
    desc: 'Optimized for Vite, Next.js static export, Astro, and plain HTML. Fast builds, zero cold starts.',
  },
  {
    icon: '🌐',
    title: 'IPFS publishing',
    desc: 'Every deployment publishes to IPFS. Content-addressed, permanent, and censorship-resistant.',
  },
  {
    icon: '🔐',
    title: 'Wallet ownership',
    desc: 'Link your wallet via SIWE. Your projects are tied to your on-chain identity, not just a login.',
  },
  {
    icon: '🗄️',
    title: 's3worm storage',
    desc: 'Project metadata, build manifests, and logs in your S3 Wrapped ORM namespace — manifests use a first-write policy for a clear audit trail.',
  },
  {
    icon: '💳',
    title: 'Prepaid credits',
    desc: 'Buy credits, spend them on deployments. No surprise invoices, no subscription lock-in.',
  },
  {
    icon: '🔧',
    title: 'Developer CLI',
    desc: 'depot login, init, deploy. Ship from your terminal without ever opening a dashboard.',
  },
];

export function FeatureGrid() {
  return (
    <section className="py-24 border-t border-white/5">
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center mb-16">
          <h2 className="text-3xl font-bold mb-3">Built for the open web</h2>
          <p className="text-white/50 max-w-md mx-auto">
            Everything you need to ship static apps with decentralized infrastructure.
          </p>
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {FEATURES.map((f) => (
            <div key={f.title} className="glass rounded-xl p-6 hover:bg-white/[0.07] transition-colors">
              <div className="text-2xl mb-4">{f.icon}</div>
              <h3 className="font-semibold mb-2">{f.title}</h3>
              <p className="text-sm text-white/50 leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ── Pricing Section ───────────────────────────

const PLANS = [
  {
    name: 'Free',
    price: '$0',
    credits: '100 credits',
    features: ['100 free credits', '3 projects', 'IPFS hosting', 'CLI access'],
    cta: 'Start free',
    href: '/signup',
    highlighted: false,
  },
  {
    name: 'Builder',
    price: '$12',
    credits: '1,500 credits',
    features: ['1,500 credits', 'Unlimited projects', 'Custom domains', 'Priority builds', 'Storage browser'],
    cta: 'Get started',
    href: '/signup?plan=builder',
    highlighted: true,
  },
  {
    name: 'Pro',
    price: '$35',
    credits: '5,000 credits',
    features: ['5,000 credits', 'Everything in Builder', 'Team access (soon)', 'Encrypted secrets (soon)', 'Priority support'],
    cta: 'Get started',
    href: '/signup?plan=pro',
    highlighted: false,
  },
];

export function PricingSection() {
  return (
    <section className="py-24 border-t border-white/5">
      <div className="max-w-5xl mx-auto px-6">
        <div className="text-center mb-16">
          <h2 className="text-3xl font-bold mb-3">Simple credit pricing</h2>
          <p className="text-white/50">
            Buy credits once. Each deployment costs a fixed amount. No surprises.
          </p>
        </div>
        <div className="grid md:grid-cols-3 gap-6">
          {PLANS.map((plan) => (
            <div
              key={plan.name}
              className={`rounded-xl p-6 border flex flex-col ${
                plan.highlighted
                  ? 'bg-brand-500/10 border-brand-500/40'
                  : 'bg-white/[0.03] border-white/10'
              }`}
            >
              <div className="mb-6">
                <div className="text-sm text-white/50 mb-1">{plan.name}</div>
                <div className="text-4xl font-bold mb-1">{plan.price}</div>
                <div className="text-sm text-white/40">{plan.credits} included</div>
              </div>
              <ul className="space-y-2 mb-8 flex-1">
                {plan.features.map((f) => (
                  <li key={f} className="text-sm text-white/70 flex items-center gap-2">
                    <span className="text-green-400">✓</span> {f}
                  </li>
                ))}
              </ul>
              <a
                href={plan.href}
                className={`text-center px-4 py-2.5 rounded-lg text-sm font-semibold transition-colors ${
                  plan.highlighted
                    ? 'bg-brand-500 hover:bg-brand-400 text-white'
                    : 'bg-white/5 hover:bg-white/10 text-white'
                }`}
              >
                {plan.cta}
              </a>
            </div>
          ))}
        </div>
        <p className="text-center text-xs text-white/30 mt-6">
          1 deployment = 10 credits · Custom domain = 5 credits/month
        </p>
      </div>
    </section>
  );
}
