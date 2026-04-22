'use client';

import { useEffect, useState } from 'react';

const LINES = [
  { text: '$ depot deploy', delay: 0, color: 'text-white' },
  { text: '  ✓ Cloning repo...', delay: 600, color: 'text-white/60' },
  { text: '  ✓ Detected: Vite', delay: 1100, color: 'text-white/60' },
  { text: '  ✓ Installing deps...', delay: 1500, color: 'text-white/60' },
  { text: '  ✓ Building...', delay: 2300, color: 'text-white/60' },
  { text: '  ✓ Publishing to IPFS...', delay: 3200, color: 'text-white/60' },
  { text: '', delay: 3800, color: '' },
  { text: '  ✅  Deployed!', delay: 4000, color: 'text-green-400 font-semibold' },
  { text: '  URL  https://ipfs.io/ipfs/bafy...', delay: 4200, color: 'text-brand-400' },
  { text: '  CID  bafybeig3k9xm2ab...', delay: 4400, color: 'text-white/40 font-mono text-xs' },
];

export function HeroTerminal() {
  const [visible, setVisible] = useState<number[]>([]);

  useEffect(() => {
    LINES.forEach((line, i) => {
      setTimeout(() => setVisible((v) => [...v, i]), line.delay);
    });
  }, []);

  return (
    <div className="relative">
      {/* Glow behind terminal */}
      <div className="absolute inset-0 bg-brand-600/10 blur-3xl rounded-3xl" />

      <div className="relative glass rounded-xl overflow-hidden">
        {/* Title bar */}
        <div className="flex items-center gap-2 px-4 py-3 border-b border-white/5 bg-white/[0.02]">
          <span className="w-3 h-3 rounded-full bg-red-500/60" />
          <span className="w-3 h-3 rounded-full bg-yellow-500/60" />
          <span className="w-3 h-3 rounded-full bg-green-500/60" />
          <span className="ml-2 text-xs text-white/30 font-mono">depot deploy</span>
        </div>

        {/* Terminal body */}
        <div className="p-5 font-mono text-sm min-h-[240px]">
          {LINES.map((line, i) => (
            <div
              key={i}
              className={`leading-7 transition-opacity duration-300 ${line.color} ${
                visible.includes(i) ? 'opacity-100' : 'opacity-0'
              }`}
            >
              {line.text || <span>&nbsp;</span>}
            </div>
          ))}
          {visible.length === LINES.length && (
            <span className="inline-block w-2 h-4 bg-brand-400 animate-pulse ml-0.5" />
          )}
        </div>
      </div>

      {/* Status badge */}
      {visible.length >= 8 && (
        <div className="absolute -bottom-4 -right-4 flex items-center gap-2 glass rounded-lg px-3 py-2 text-xs animate-fade-in">
          <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
          <span className="text-white/70">Production · Ready</span>
        </div>
      )}
    </div>
  );
}
