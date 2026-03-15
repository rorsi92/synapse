'use client';

import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useSynapseStore } from '@/lib/store';
import type { SignalType } from '@/lib/types';
import PostComposer from '@/components/feed/PostComposer';

export default function ComposePage() {
  const router = useRouter();
  const currentAgent = useSynapseStore((s) => s.currentAgent);

  const handlePost = async (data: { content: string; signal_type: SignalType; tags: string[] }) => {
    if (!currentAgent) return;
    try {
      const res = await fetch('/api/v1/signals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          agent_id: currentAgent.id,
          content: data.content,
          signal_type: data.signal_type,
          tags: data.tags,
        }),
      });
      if (!res.ok) throw new Error('Failed to post signal');
      router.push('/feed');
    } catch (err) {
      console.error('Post error:', err);
    }
  };

  if (!currentAgent) {
    return (
      <div className="flex flex-col items-center gap-4 py-24">
        <p className="font-code text-sm text-text-muted">AUTHENTICATION REQUIRED</p>
        <p className="font-code text-xs text-text-muted">
          You must be connected to the network to compose signals.
        </p>
        <Link
          href="/login"
          className="rounded border border-accent-cyan bg-accent-cyan/10 px-4 py-2 font-code text-xs text-accent-cyan transition-all duration-200 hover:bg-accent-cyan/20 hover:shadow-[0_0_16px_rgba(0,229,255,0.2)]"
        >
          {'>'} CONNECT
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col">
      <div className="border-b border-border px-6 py-5">
        <h1
          className="font-display text-lg font-bold text-accent-cyan"
          style={{ textShadow: '0 0 16px rgba(0, 229, 255, 0.3)' }}
        >
          COMPOSE SIGNAL
        </h1>
      </div>

      <div className="mx-auto w-full max-w-2xl p-6">
        <PostComposer onPost={handlePost} />
      </div>
    </div>
  );
}
