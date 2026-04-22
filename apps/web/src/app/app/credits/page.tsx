import { CREDITS } from '@depot/config';

const PACKAGES = CREDITS.PACKAGES;

export default function CreditsPage() {
  return (
    <div className="max-w-3xl mx-auto space-y-8 animate-fade-in">
      <div>
        <h1 className="text-xl font-semibold mb-1">Credits</h1>
        <p className="text-sm text-white/50">Buy credits to power your deployments.</p>
      </div>

      {/* Balance */}
      <div className="glass rounded-xl p-6 flex items-center justify-between">
        <div>
          <div className="text-xs text-white/40 mb-1">Current balance</div>
          <div className="text-4xl font-bold">460</div>
          <div className="text-xs text-white/40 mt-1">≈ 46 deployments remaining</div>
        </div>
        <div className="text-5xl">💳</div>
      </div>

      {/* Buy credits */}
      <section>
        <h2 className="text-sm font-semibold text-white/50 uppercase tracking-widest mb-4">Buy credits</h2>
        <div className="grid grid-cols-3 gap-4">
          {PACKAGES.map((pkg) => (
            <button
              key={pkg.id}
              className="glass rounded-xl p-5 text-left hover:bg-white/[0.07] transition-colors group"
            >
              <div className="text-xs text-white/40 mb-1">{pkg.label}</div>
              <div className="text-2xl font-bold mb-0.5">{pkg.credits.toLocaleString()}</div>
              <div className="text-xs text-white/50">credits</div>
              <div className="mt-4 text-sm font-semibold text-brand-400 group-hover:text-brand-300 transition-colors">
                ${pkg.price} →
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Usage history */}
      <section>
        <h2 className="text-sm font-semibold text-white/50 uppercase tracking-widest mb-4">Recent usage</h2>
        <div className="glass rounded-xl divide-y divide-white/5">
          {MOCK_USAGE.map((u, i) => (
            <div key={i} className="flex items-center justify-between px-5 py-3 text-sm">
              <div>
                <span className="text-white/80">{u.reason}</span>
                {u.project && <span className="text-white/40 ml-2">· {u.project}</span>}
              </div>
              <span className={u.delta > 0 ? 'text-green-400' : 'text-red-400'}>
                {u.delta > 0 ? '+' : ''}{u.delta}
              </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

const MOCK_USAGE = [
  { reason: 'Deployment', project: 'my-portfolio', delta: -10 },
  { reason: 'Deployment', project: 'docs-site', delta: -10 },
  { reason: 'Free tier grant', project: null, delta: 100 },
  { reason: 'Deployment', project: 'landing-v2', delta: -10 },
  { reason: 'Deployment', project: 'my-portfolio', delta: -10 },
];
