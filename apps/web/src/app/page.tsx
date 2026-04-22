import Link from 'next/link';
import { NavBar } from '@/components/nav-bar';
import { Footer } from '@/components/footer';
import { HeroTerminal } from '@/components/hero-terminal';
import { FeatureGrid } from '@/components/feature-grid';
import { PricingSection } from '@/components/pricing-section';

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col">
      <NavBar />

      {/* ── Hero ─────────────────────────────── */}
      <section className="relative flex-1 flex items-center overflow-hidden pt-24 pb-32">
        {/* Background glow */}
        <div className="absolute inset-0 -z-10">
          <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[500px] bg-brand-600/20 rounded-full blur-[120px]" />
        </div>

        <div className="max-w-7xl mx-auto px-6 grid lg:grid-cols-2 gap-16 items-center w-full">
          {/* Left: copy */}
          <div className="animate-slide-up">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-500/10 border border-brand-500/20 text-brand-400 text-sm font-medium mb-6">
              <span className="w-1.5 h-1.5 rounded-full bg-brand-400 animate-pulse-slow" />
              Static apps · IPFS hosting · Wallet ownership
            </div>

            <h1 className="text-5xl lg:text-6xl font-bold tracking-tight leading-[1.1] mb-6">
              Deploy apps with{' '}
              <span className="gradient-text">wallet-native</span> ownership
            </h1>

            <p className="text-xl text-white/60 leading-relaxed mb-10 max-w-lg">
              A clean deployment platform for static apps. Import your repo,
              connect your wallet, deploy in seconds — your artifacts live on
              IPFS, your metadata in{' '}
              <span className="text-white/80 font-mono text-base">s3worm</span>.
            </p>

            <div className="flex flex-wrap gap-4">
              <Link
                href="/signup"
                className="px-6 py-3 bg-brand-500 hover:bg-brand-400 text-white font-semibold rounded-lg transition-colors"
              >
                Start building
              </Link>
              <Link
                href="/docs"
                className="px-6 py-3 bg-white/5 hover:bg-white/10 border border-white/10 text-white/80 font-semibold rounded-lg transition-colors"
              >
                View docs
              </Link>
            </div>

            {/* Trust strip */}
            <div className="mt-12 flex items-center gap-6 text-white/30 text-sm">
              <span>GitHub login</span>
              <span>·</span>
              <span>SIWE wallet</span>
              <span>·</span>
              <span>IPFS publish</span>
              <span>·</span>
              <span>s3worm storage</span>
            </div>
          </div>

          {/* Right: terminal demo */}
          <div className="hidden lg:block">
            <HeroTerminal />
          </div>
        </div>
      </section>

      {/* ── How it works ─────────────────────── */}
      <section className="py-24 border-t border-white/5">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold mb-3">How it works</h2>
            <p className="text-white/50">Deploy in four steps</p>
          </div>
          <div className="grid md:grid-cols-4 gap-8">
            {HOW_IT_WORKS.map((step, i) => (
              <div key={i} className="text-center">
                <div className="w-10 h-10 rounded-full bg-brand-500/10 border border-brand-500/20 text-brand-400 font-bold text-lg flex items-center justify-center mx-auto mb-4">
                  {i + 1}
                </div>
                <h3 className="font-semibold mb-2">{step.title}</h3>
                <p className="text-sm text-white/50">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Feature grid ─────────────────────── */}
      <FeatureGrid />

      {/* ── CLI teaser ───────────────────────── */}
      <section className="py-24 border-t border-white/5">
        <div className="max-w-3xl mx-auto px-6 text-center">
          <h2 className="text-3xl font-bold mb-4">Deploy from your terminal</h2>
          <p className="text-white/50 mb-10">
            Install the CLI and deploy without leaving your workflow.
          </p>
          <div className="terminal text-left space-y-1">
            <p><span className="text-white/30">$</span> npm install -g @depot/cli</p>
            <p><span className="text-white/30">$</span> depot login</p>
            <p><span className="text-white/30">$</span> depot init</p>
            <p><span className="text-white/30">$</span> depot deploy</p>
            <p className="text-white/40 mt-3">✅  Deployed → https://ipfs.io/ipfs/bafy...</p>
          </div>
        </div>
      </section>

      {/* ── Pricing ──────────────────────────── */}
      <PricingSection />

      <Footer />
    </div>
  );
}

const HOW_IT_WORKS = [
  { title: 'Connect GitHub', desc: 'Sign in with GitHub and import any repo in one click.' },
  { title: 'Configure build', desc: 'Pick your framework. We auto-detect the build command.' },
  { title: 'Deploy', desc: 'We build, publish to IPFS, and store metadata in s3worm.' },
  { title: 'Own it', desc: 'Link your wallet for cryptographic project ownership.' },
];
