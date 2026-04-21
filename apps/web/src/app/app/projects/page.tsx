import Link from 'next/link';
import { Plus } from 'lucide-react';

export default function ProjectsPage() {
  return (
    <div className="max-w-5xl mx-auto space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">Projects</h1>
        <Link
          href="/app/projects/new"
          className="flex items-center gap-1.5 px-3 py-1.5 bg-brand-500 hover:bg-brand-400 text-white text-sm font-medium rounded-lg transition-colors"
        >
          <Plus className="w-3.5 h-3.5" />
          New project
        </Link>
      </div>

      {/* TODO: fetch real projects via server action */}
      <div className="glass rounded-xl p-12 text-center">
        <div className="text-4xl mb-4">📁</div>
        <h3 className="font-semibold mb-2">No projects yet</h3>
        <p className="text-sm text-white/50 mb-6">Import a repo or upload files to create your first project.</p>
        <Link
          href="/app/projects/new"
          className="inline-flex items-center gap-2 px-4 py-2 bg-brand-500 hover:bg-brand-400 text-white text-sm font-semibold rounded-lg transition-colors"
        >
          <Plus className="w-4 h-4" />
          Create first project
        </Link>
      </div>
    </div>
  );
}
