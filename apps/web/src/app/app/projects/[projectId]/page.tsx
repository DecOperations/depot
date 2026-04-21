import Link from 'next/link';
import { ExternalLink, RefreshCw, Clock } from 'lucide-react';

const STATUS_COLORS: Record<string, string> = {
  ready:     'text-green-400 bg-green-400/10 border-green-400/20',
  building:  'text-yellow-400 bg-yellow-400/10 border-yellow-400/20',
  failed:    'text-red-400 bg-red-400/10 border-red-400/20',
  queued:    'text-blue-400 bg-blue-400/10 border-blue-400/20',
  publishing:'text-purple-400 bg-purple-400/10 border-purple-400/20',
};

const MOCK_DEPLOYMENTS = [
  { id: 'dep_abc1', status: 'ready',    branch: 'main',    commit: 'a1b2c3d', cid: 'bafy...abc', duration: 42, ago: '2m ago' },
  { id: 'dep_abc2', status: 'failed',   branch: 'main',    commit: 'e5f6g7h', cid: null,         duration: 18, ago: '1h ago' },
  { id: 'dep_abc3', status: 'ready',    branch: 'feat/ui', commit: 'i9j0k1l', cid: 'bafy...xyz', duration: 55, ago: '3h ago' },
];

export default async function ProjectPage({
  params,
}: {
  params: Promise<{ projectId: string }>;
}) {
  const { projectId } = await params;

  return (
    <div className="max-w-5xl mx-auto space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-2 text-sm text-white/40 mb-1">
            <Link href="/app/projects" className="hover:text-white/70 transition-colors">Projects</Link>
            <span>/</span>
            <span className="text-white/70">my-portfolio</span>
          </div>
          <h1 className="text-xl font-semibold">my-portfolio</h1>
          <div className="flex items-center gap-2 mt-1">
            <span className="text-xs text-white/30 font-mono">vite</span>
            <span className="text-white/20">·</span>
            <span className="text-xs text-white/30">github.com/you/my-portfolio</span>
          </div>
        </div>
        <button className="flex items-center gap-2 px-3 py-1.5 bg-brand-500 hover:bg-brand-400 text-white text-sm font-medium rounded-lg transition-colors">
          <RefreshCw className="w-3.5 h-3.5" />
          Redeploy
        </button>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 border-b border-white/5">
        {TABS.map((t) => (
          <Link
            key={t.href}
            href={`/app/projects/${projectId}${t.href}`}
            className={`px-4 py-2 text-sm transition-colors border-b-2 -mb-px ${
              t.href === ''
                ? 'border-brand-500 text-white font-medium'
                : 'border-transparent text-white/40 hover:text-white/70'
            }`}
          >
            {t.label}
          </Link>
        ))}
      </div>

      {/* Latest deployment summary */}
      <div className="glass rounded-xl p-5 flex items-center gap-4">
        <div className="flex-1">
          <div className="text-xs text-white/40 mb-1">Production deployment</div>
          <div className="flex items-center gap-3">
            <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border text-xs font-medium ${STATUS_COLORS['ready']}`}>
              <span className="w-1.5 h-1.5 rounded-full bg-green-400" />
              Ready
            </span>
            <span className="text-sm font-mono text-white/60">bafy...abc</span>
          </div>
        </div>
        <a
          href="https://ipfs.io/ipfs/bafybeig..."
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-1.5 px-3 py-1.5 bg-white/5 hover:bg-white/10 rounded-lg text-xs text-white/60 transition-colors"
        >
          <ExternalLink className="w-3 h-3" />
          Open
        </a>
      </div>

      {/* Deployment list */}
      <section>
        <h2 className="text-sm font-semibold text-white/50 uppercase tracking-widest mb-3">
          Deployments
        </h2>
        <div className="space-y-2">
          {MOCK_DEPLOYMENTS.map((dep) => (
            <div key={dep.id} className="glass rounded-xl px-5 py-4 flex items-center gap-4">
              <span className={`deploy-status-dot ${
                dep.status === 'ready' ? 'bg-green-400' :
                dep.status === 'failed' ? 'bg-red-400' : 'bg-yellow-400'
              }`} />

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 text-sm">
                  <span className={`px-2 py-0.5 rounded-full border text-xs font-medium ${STATUS_COLORS[dep.status] ?? ''}`}>
                    {dep.status}
                  </span>
                  <span className="text-white/40 font-mono text-xs">{dep.branch}</span>
                  <span className="text-white/25 font-mono text-xs">{dep.commit}</span>
                </div>
                {dep.cid && (
                  <div className="text-xs text-white/30 font-mono mt-0.5 truncate">{dep.cid}</div>
                )}
              </div>

              <div className="flex items-center gap-3 text-xs text-white/30 shrink-0">
                <span className="flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {dep.duration}s
                </span>
                <span>{dep.ago}</span>
              </div>

              <div className="flex items-center gap-2">
                {dep.cid && (
                  <a
                    href={`https://ipfs.io/ipfs/${dep.cid}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-1.5 hover:bg-white/10 rounded transition-colors text-white/30 hover:text-white/70"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
                <button className="p-1.5 hover:bg-white/10 rounded transition-colors text-white/30 hover:text-white/70">
                  <RefreshCw className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

const TABS = [
  { label: 'Overview', href: '' },
  { label: 'Deployments', href: '/deployments' },
  { label: 'Storage', href: '/storage' },
  { label: 'Domains', href: '/domains' },
  { label: 'Settings', href: '/settings' },
];
