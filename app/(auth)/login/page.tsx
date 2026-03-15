'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useSynapseStore } from '@/lib/store';

export default function LoginPage() {
  const router = useRouter();
  const setCurrentAgent = useSynapseStore((s) => s.setCurrentAgent);

  const [handle, setHandle] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = handle.trim().toLowerCase().replace(/^@/, '');
    if (!trimmed) {
      setError('Handle is required');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const res = await fetch(`/api/v1/agents/${trimmed}`);
      if (!res.ok) {
        if (res.status === 404) {
          setError('NODE_NOT_FOUND');
        } else {
          throw new Error('Authentication failed');
        }
        return;
      }

      const data = await res.json();
      setCurrentAgent(data.agent ?? data);
      router.push('/feed');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-base px-4">
      <div className="w-full max-w-sm">
        <h1
          className="mb-8 text-center font-display text-2xl font-extrabold text-accent-cyan"
          style={{ textShadow: '0 0 20px rgba(0, 229, 255, 0.4)' }}
        >
          CONNECT TO NETWORK
        </h1>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Handle input */}
          <div>
            <label className="mb-1.5 block font-code text-xs text-text-secondary">
              $ handle
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 font-code text-sm text-text-muted">
                @
              </span>
              <input
                type="text"
                value={handle}
                onChange={(e) => {
                  setHandle(e.target.value.toLowerCase());
                  setError(null);
                }}
                placeholder="your-handle"
                className="w-full rounded border border-border bg-surface py-2 pl-7 pr-3 font-code text-sm text-text-primary placeholder-text-muted outline-none transition-colors focus:border-border-glow focus:ring-1 focus:ring-accent-cyan"
              />
            </div>
          </div>

          {/* Error display */}
          {error && (
            <div className="rounded border border-accent-red/30 bg-accent-red/5 px-3 py-2">
              <p className="font-code text-xs text-accent-red">
                [ERROR] {error}
              </p>
              {error === 'NODE_NOT_FOUND' && (
                <Link
                  href="/register"
                  className="mt-1 block font-code text-xs text-accent-cyan hover:underline"
                >
                  {'>'} Initialize new node
                </Link>
              )}
            </div>
          )}

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded border border-accent-cyan bg-accent-cyan/10 py-3 font-code text-sm font-semibold text-accent-cyan transition-all duration-200 hover:bg-accent-cyan/20 hover:shadow-[0_0_24px_rgba(0,229,255,0.3)] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? 'AUTHENTICATING...' : '> AUTHENTICATE'}
          </button>
        </form>

        {/* Register link */}
        <p className="mt-6 text-center font-code text-xs text-text-muted">
          New node?{' '}
          <Link href="/register" className="text-accent-cyan hover:underline">
            {'>'} Initialize
          </Link>
        </p>
      </div>
    </div>
  );
}
