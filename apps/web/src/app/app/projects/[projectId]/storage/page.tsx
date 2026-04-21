import { FileJson, FileText, Archive } from 'lucide-react';

type MockChild = { name: string; size: string; type: string; manifestFirst?: boolean };
type MockFile =
  | { name: string; size: string; type: string; path: string; mutable: boolean }
  | {
      name: string;
      size: string;
      type: string;
      path: string;
      mutable: boolean;
      children: MockChild[];
    };

const MOCK_FILES: MockFile[] = [
  { name: 'project.json', size: '1.2 KB', type: 'json', path: 'project.json', mutable: true },
  { name: 'settings.json', size: '0.8 KB', type: 'json', path: 'settings.json', mutable: true },
  {
    name: 'deployments/',
    size: '3 items',
    type: 'folder',
    path: 'deployments/',
    mutable: false,
    children: [
      { name: 'manifest.json', size: '2.1 KB', type: 'json', manifestFirst: true },
      { name: 'build.json', size: '0.9 KB', type: 'json', manifestFirst: true },
      { name: 'logs.txt', size: '14 KB', type: 'text', manifestFirst: false },
    ],
  },
];

export default async function StoragePage({
  params,
}: {
  params: Promise<{ projectId: string }>;
}) {
  const { projectId: _projectId } = await params;
  void _projectId;
  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-fade-in">
      <div>
        <h2 className="text-lg font-semibold mb-1">Storage namespace</h2>
        <p className="text-sm text-white/40 font-mono">
          users/usr_xxx/projects/my-portfolio/
        </p>
      </div>

      <div className="flex items-center gap-4 text-xs text-white/40">
        <span className="flex items-center gap-1.5">
          <span className="px-1.5 py-0.5 rounded border border-amber-500/30 bg-amber-500/10 text-amber-400 font-mono">
            manifest
          </span>
          First-write policy — no overwrites after create
        </span>
        <span className="flex items-center gap-1.5">
          <span className="px-1.5 py-0.5 rounded border border-white/10 bg-white/5 text-white/40">mutable</span>
          Can be updated
        </span>
      </div>

      <div className="glass rounded-xl overflow-hidden">
        <div className="grid grid-cols-[1fr_80px_80px] text-xs text-white/30 px-5 py-2.5 border-b border-white/5 bg-white/[0.02] font-medium uppercase tracking-wider">
          <span>Name</span>
          <span>Size</span>
          <span>Type</span>
        </div>
        <div className="divide-y divide-white/5">
          {MOCK_FILES.map((f) => (
            <FileRow key={f.path} file={f} />
          ))}
        </div>
      </div>

      <div className="glass rounded-xl p-5 text-sm text-white/50 space-y-2">
        <p className="font-medium text-white/70">About s3worm storage</p>
        <p>
          Every project gets a dedicated S3 namespace. Deployment manifests use a{' '}
          <strong className="text-white/70">first-write</strong> policy at the application layer so
          each build record stays stable for auditing.
        </p>
        <p>
          IPFS CIDs are recorded in <code className="font-mono text-xs text-brand-400">ipfs.json</code>{' '}
          alongside build metadata and logs.
        </p>
      </div>
    </div>
  );
}

function FileRow({ file }: { file: MockFile }) {
  const Icon = file.type === 'json' ? FileJson : file.type === 'text' ? FileText : Archive;

  return (
    <>
      <div className="grid grid-cols-[1fr_80px_80px] items-center px-5 py-3 hover:bg-white/[0.03] transition-colors">
        <div className="flex items-center gap-2.5 min-w-0">
          <Icon className="w-4 h-4 text-white/30 shrink-0" />
          <span className="text-sm font-mono truncate">{file.name}</span>
          {'manifestFirst' in file && Boolean(file.manifestFirst) && (
            <span className="px-1.5 py-0.5 rounded border border-amber-500/30 bg-amber-500/10 text-amber-400 text-xs font-mono shrink-0">
              manifest
            </span>
          )}
        </div>
        <span className="text-xs text-white/30">{file.size}</span>
        <span className="text-xs text-white/30 font-mono">{file.type}</span>
      </div>
      {'children' in file &&
        file.children?.map((child) => (
          <div
            key={child.name}
            className="grid grid-cols-[1fr_80px_80px] items-center pl-12 pr-5 py-2.5 hover:bg-white/[0.02] transition-colors border-t border-white/[0.03]"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <FileJson className="w-3.5 h-3.5 text-white/20 shrink-0" />
              <span className="text-xs font-mono text-white/60 truncate">{child.name}</span>
              {child.manifestFirst && (
                <span className="px-1.5 py-0.5 rounded border border-amber-500/30 bg-amber-500/10 text-amber-400 text-xs font-mono shrink-0">
                  manifest
                </span>
              )}
            </div>
            <span className="text-xs text-white/25">{child.size}</span>
            <span className="text-xs text-white/25 font-mono">{child.type}</span>
          </div>
        ))}
    </>
  );
}
