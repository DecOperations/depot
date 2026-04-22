import Link from 'next/link';
import { CREDITS } from '@depot/config';

const PLANS = CREDITS.PACKAGES.map((p) => ({
  id: p.id,
  label: p.label,
  credits: p.credits,
  price: p.price,
}));

export function PricingSection() {
  return (
    <section className="py-24 border-t border-white/5">
      <div className="max-w-5xl mx-auto px-6">
        <h2 className="text-3xl font-bold text-center mb-4">Credits</h2>
        <p className="text-white/50 text-center mb-12 max-w-xl mx-auto">
          Prepaid deployment credits. Each production deploy uses credits from your balance.
        </p>
        <div className="grid md:grid-cols-3 gap-6">
          {PLANS.map((plan) => (
            <div
              key={plan.id}
              className="glass rounded-2xl p-6 flex flex-col border border-white/10"
            >
              <h3 className="text-lg font-semibold mb-1">{plan.label}</h3>
              <p className="text-3xl font-bold text-white mb-1">
                ${plan.price}
                <span className="text-sm font-normal text-white/40"> USD</span>
              </p>
              <p className="text-sm text-brand-400 mb-6">{plan.credits.toLocaleString()} credits</p>
              <Link
                href={`/signup?plan=${plan.id}`}
                className="mt-auto text-center py-2.5 rounded-lg bg-brand-500 hover:bg-brand-400 text-white text-sm font-medium transition-colors"
              >
                Get started
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
