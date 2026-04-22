'use client';

import { useState } from 'react';
import { GitBranch, Upload, Layout } from 'lucide-react';
import { FRAMEWORK_PRESETS } from '@depot/config';
import type { Framework } from '@depot/shared';

type Mode = 'github' | 'upload' | 'template';

export default function NewProjectPage() {
  const [mode, setMode] = useState<Mode>('github');
  const [repoUrl, setRepoUrl] = useState('');
  const [name, setName] = useState('');
  const [framework, setFramework] = useState<Framework>('vite');
  const [buildCommand, setBuildCommand] = useState('');
  const [outputDir, setOutputDir] = useState('');

  const preset = FRAMEWORK_PRESETS[framework];

  const handleFrameworkChange = (fw: Framework) => {
    setFramework(fw);
    setBuildCommand(FRAMEWORK_PRESETS[fw].buildCommand);
    setOutputDir(FRAMEWORK_PRESETS[fw].outputDir);
  };

  return (
    <div className="max-w-2xl mx-auto animate-fade-in">
      <h1 className="text-xl font-semibold mb-6">New project</h1>

      {/* Mode selector */}
      <div className="grid grid-cols-3 gap-3 mb-8">
        {MODES.map((m) => (
          <button
            key={m.id}
            onClick={() => setMode(m.id as Mode)}
            className={`flex flex-col items-center gap-2 p-4 rounded-xl border text-sm transition-colors ${
              mode === m.id
                ? 'bg-brand-500/10 border-brand-500/40 text-white'
                : 'bg-white/[0.02] border-white/10 text-white/50 hover:text-white/80 hover:bg-white/5'
            }`}
          >
            <m.icon className="w-5 h-5" />
            {m.label}
          </button>
        ))}
      </div>

      <div className="glass rounded-xl p-6 space-y-5">
        {/* GitHub import */}
        {mode === 'github' && (
          <div className="space-y-4">
            <Field label="Repository URL">
              <input
                type="url"
                value={repoUrl}
                onChange={(e) => setRepoUrl(e.target.value)}
                placeholder="https://github.com/you/your-repo"
                className="input"
              />
            </Field>
          </div>
        )}

        {/* Common fields */}
        <Field label="Project name">
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="my-app"
            className="input"
          />
        </Field>

        <Field label="Framework">
          <select
            value={framework}
            onChange={(e) => handleFrameworkChange(e.target.value as Framework)}
            className="input"
          >
            {Object.values(FRAMEWORK_PRESETS).map((p) => (
              <option key={p.id} value={p.id}>
                {p.icon}  {p.label}
              </option>
            ))}
          </select>
        </Field>

        <div className="grid grid-cols-2 gap-4">
          <Field label="Build command">
            <input
              type="text"
              value={buildCommand || preset.buildCommand}
              onChange={(e) => setBuildCommand(e.target.value)}
              placeholder={preset.buildCommand}
              className="input font-mono text-xs"
            />
          </Field>
          <Field label="Output directory">
            <input
              type="text"
              value={outputDir || preset.outputDir}
              onChange={(e) => setOutputDir(e.target.value)}
              placeholder={preset.outputDir}
              className="input font-mono text-xs"
            />
          </Field>
        </div>

        <button
          type="button"
          className="w-full py-2.5 bg-brand-500 hover:bg-brand-400 text-white font-semibold rounded-lg transition-colors"
        >
          Create &amp; deploy
        </button>
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-xs font-medium text-white/50 mb-1.5">{label}</label>
      {children}
    </div>
  );
}

const MODES = [
  { id: 'github', label: 'Import from GitHub', icon: GitBranch },
  { id: 'upload', label: 'Upload files', icon: Upload },
  { id: 'template', label: 'From template', icon: Layout },
];
