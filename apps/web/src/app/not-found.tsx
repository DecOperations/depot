import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-surface-0 p-6">
      <div className="max-w-md w-full glass rounded-2xl p-8 text-center space-y-4">
        <h1 className="text-2xl font-bold">404</h1>
        <p className="text-sm text-white/50">This page does not exist.</p>
        <Link href="/" className="inline-block text-sm text-brand-400 hover:text-brand-300">
          Go home
        </Link>
      </div>
    </div>
  );
}
