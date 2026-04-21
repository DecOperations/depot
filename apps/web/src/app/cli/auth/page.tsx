'use client';

import { useSearchParams } from 'next/navigation';
import { Suspense, useState } from 'react';

function CliAuthInner() {
  const searchParams = useSearchParams();
  const code = searchParams.get('code')?.trim() ?? '';
  const [status, setStatus] = useState<'idle' | 'loading' | 'done' | 'error'>('idle');
  const [message, setMessage] = useState<string | null>(null);

  async function authorize() {
    if (!code) {
      setMessage('Missing device code.');
      setStatus('error');
      return;
    }
    setStatus('loading');
    setMessage(null);
    try {
      const res = await fetch('/api/cli/login/authorize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: code.toUpperCase() }),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) {
        setMessage((body as { error?: { message?: string } }).error?.message ?? 'Authorize failed');
        setStatus('error');
        return;
      }
      setStatus('done');
      setMessage('You can return to the terminal — the CLI should pick up the token automatically.');
    } catch {
      setMessage('Network error');
      setStatus('error');
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-surface-0">
      <div className="max-w-md w-full glass rounded-2xl p-8 space-y-4 text-center">
        <h1 className="text-lg font-semibold">Authorize CLI login</h1>
        {code ? (
          <p className="text-sm text-white/50">
            Code <span className="font-mono text-brand-400">{code.toUpperCase()}</span>
          </p>
        ) : (
          <p className="text-sm text-white/50">No device code in the URL.</p>
        )}
        <button
          type="button"
          onClick={() => void authorize()}
          disabled={!code || status === 'loading' || status === 'done'}
          className="w-full py-2.5 rounded-lg bg-brand-500 hover:bg-brand-400 disabled:opacity-40 text-white text-sm font-semibold transition-colors"
        >
          {status === 'loading' ? 'Authorizing…' : status === 'done' ? 'Authorized' : 'Authorize device'}
        </button>
        {message && (
          <p className={`text-xs ${status === 'error' ? 'text-red-400' : 'text-white/60'}`}>{message}</p>
        )}
      </div>
    </div>
  );
}

export default function CliAuthPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-surface-0" />}>
      <CliAuthInner />
    </Suspense>
  );
}
