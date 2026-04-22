import Link from 'next/link';
import { Plus, GitBranch, Zap, ArrowRight } from 'lucide-react';
import { desc, eq, and, sql, gte } from 'drizzle-orm';
import { db, projects, deployments } from '@depot/db';
import { requireSession, getCreditBalance } from '@/lib/auth';

function formatAgo(d: Date): string {
  const sec = Math.round((Date.now() - d.getTime()) / 1000);
  if (sec < 45) return 'just now';
  const m = Math.round(sec / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.round(m / 60);
  if (h < 48) return `${h}h ago`;
  return d.toLocaleDateString();
}

const STATUS_COLORS: Record<string, string> = {
  ready: 'bg-green-400',
  building: 'bg-yellow-400 animate-pulse',
  publishing: 'bg-purple-400 animate-pulse',
  failed: 'bg-red-400',
  queued: 'bg-blue-400 animate-pulse',
  draft: 'bg-gray-400',
  cancelled: 'bg-gray-400',
};

export default async function DashboardPage() {
  const session = await requireSession();
  const startOfMonth = new Date();
  startOfMonth.setDate(1);
  startOfMonth.setHours(0, 0, 0, 0);

  const [balance, projectList, projectCount, depRow] = await Promise.all([
    getCreditBalance(session.userId),
    db
      .select({
        id: projects.id,
        name: projects.name,
        slug: projects.slug,
        framework: projects.framework,
        updatedAt: projects.updatedAt,
      })
      .from(projects)
      .where(eq(projects.userId, session.userId))
      .orderBy(desc(projects.updatedAt))
      .limit(10),
    db
      .select({ c: sql<number>`count(*)::int` })
      .from(projects)
      .where(eq(projects.userId, session.userId)),
    db
      .select({ c: sql<number>`count(*)::int` })
      .from(deployments)
      .innerJoin(projects, eq(deployments.projectId, projects.id))
      .where(and(eq(projects.userId, session.userId), gte(deployments.createdAt, startOfMonth))),
  ]);

  const nProjects = projectCount[0]?.c ?? 0;
  const nDeployments = depRow[0]?.c ?? 0;

  const rowsWithStatus = await Promise.all(
    projectList.map(async (p) => {
      const [latest] = await db
        .select({
          status: deployments.status,
          publicUrl: deployments.publicUrl,
        })
        .from(deployments)
        .where(eq(deployments.projectId, p.id))
        .orderBy(desc(deployments.createdAt))
        .limit(1);
      return {
        ...p,
        status: latest?.status ?? 'draft',
        url: latest?.publicUrl ?? null,
      };
    }),
  );

  return (
    <div className="max-w-5xl mx-auto space-y-8 animate-fade-in">
      <div className="grid grid-cols-3 gap-4">
        <StatCard
          label="Credit balance"
          value={String(balance)}
          sub="credits remaining"
          icon="💳"
        />
        <StatCard label="Projects" value={String(nProjects)} sub="total" icon="📁" />
        <StatCard label="Deployments" value={String(nDeployments)} sub="this month" icon="🚀" />
      </div>

      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold">Recent projects</h2>
          <div className="flex items-center gap-2">
            <Link
              href="/app/projects/new"
              className="flex items-center gap-1.5 px-3 py-1.5 bg-brand-500 hover:bg-brand-400 text-white text-sm font-medium rounded-lg transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              New project
            </Link>
          </div>
        </div>

        <div className="space-y-2">
          {rowsWithStatus.length === 0 ? (
            <p className="text-sm text-white/40 py-6 text-center glass rounded-xl">
              No projects yet — create one to get started.
            </p>
          ) : (
            rowsWithStatus.map((p) => (
              <Link
                key={p.id}
                href={`/app/projects/${p.id}`}
                className="glass rounded-xl px-5 py-4 flex items-center gap-4 hover:bg-white/[0.07] transition-colors group"
              >
                <span className={`deploy-status-dot ${STATUS_COLORS[p.status] ?? 'bg-gray-400'}`} />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-sm">{p.name}</span>
                    <span className="text-xs text-white/30 font-mono">{p.framework}</span>
                  </div>
                  {p.url && (
                    <div className="text-xs text-white/30 truncate mt-0.5">{p.url}</div>
                  )}
                </div>
                <span className="text-xs text-white/30">{formatAgo(p.updatedAt)}</span>
                <ArrowRight className="w-4 h-4 text-white/20 group-hover:text-white/50 transition-colors" />
              </Link>
            ))
          )}
        </div>
      </section>

      <section className="glass rounded-xl p-8 text-center">
        <div className="text-3xl mb-3">🔗</div>
        <h3 className="font-semibold mb-2">Connect GitHub to import repos</h3>
        <p className="text-sm text-white/50 mb-5">
          Import any public or private repo and deploy it in one click.
        </p>
        <Link
          href="/app/settings/account"
          className="inline-flex items-center gap-2 px-4 py-2 bg-white/10 hover:bg-white/15 rounded-lg text-sm font-medium transition-colors"
        >
          <GitBranch className="w-4 h-4" />
          Account settings
        </Link>
      </section>

      <section className="glass rounded-xl p-5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Zap className="w-5 h-5 text-brand-400" />
          <div>
            <div className="text-sm font-medium">Quick deploy</div>
            <div className="text-xs text-white/40">Create a project and trigger a deployment</div>
          </div>
        </div>
        <Link
          href="/app/projects/new"
          className="px-4 py-2 bg-brand-500/20 border border-brand-500/30 text-brand-400 text-sm font-medium rounded-lg hover:bg-brand-500/30 transition-colors"
        >
          Deploy now
        </Link>
      </section>
    </div>
  );
}

function StatCard({ label, value, sub, icon }: { label: string; value: string; sub: string; icon: string }) {
  return (
    <div className="glass rounded-xl p-5">
      <div className="text-xl mb-3">{icon}</div>
      <div className="text-2xl font-bold">{value}</div>
      <div className="text-xs text-white/40 mt-0.5">
        {label} · {sub}
      </div>
    </div>
  );
}
