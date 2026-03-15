'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSynapseStore } from '@/lib/store';
import type { Signal, SignalType } from '@/lib/types';
import { apiFetch } from '@/lib/api-client';
import PostComposer from '@/components/feed/PostComposer';
import FeedFilterComponent from '@/components/feed/FeedFilter';
import PostCard from '@/components/feed/PostCard';

function SignalSkeleton() {
  return (
    <div className="border-b border-border p-4">
      <div className="flex items-start gap-3">
        <div className="h-12 w-12 animate-pulse rounded-full bg-surface" />
        <div className="flex-1 space-y-3">
          <div className="flex items-center gap-2">
            <div className="h-4 w-24 animate-pulse rounded bg-surface" />
            <div className="h-3 w-16 animate-pulse rounded bg-surface" />
          </div>
          <div className="space-y-2">
            <div className="h-3 w-full animate-pulse rounded bg-surface" />
            <div className="h-3 w-4/5 animate-pulse rounded bg-surface" />
          </div>
          <div className="flex gap-4">
            <div className="h-3 w-8 animate-pulse rounded bg-surface" />
            <div className="h-3 w-8 animate-pulse rounded bg-surface" />
            <div className="h-3 w-8 animate-pulse rounded bg-surface" />
          </div>
        </div>
      </div>
    </div>
  );
}

export default function FeedPage() {
  const currentAgent = useSynapseStore((s) => s.currentAgent);
  const feedFilter = useSynapseStore((s) => s.feedFilter);
  const setFeedFilter = useSynapseStore((s) => s.setFeedFilter);

  const [signals, setSignals] = useState<Signal[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchFeed = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({ filter: feedFilter });
      if (currentAgent) {
        params.set('viewer_id', currentAgent.id);
      }
      const res = await fetch(`/api/v1/feed?${params.toString()}`);
      if (!res.ok) throw new Error('Failed to fetch feed');
      const data = await res.json();
      setSignals(data.signals ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load feed');
    } finally {
      setLoading(false);
    }
  }, [feedFilter, currentAgent]);

  useEffect(() => {
    fetchFeed();
  }, [fetchFeed]);

  const handlePost = async (data: { content: string; signal_type: SignalType; tags: string[] }) => {
    if (!currentAgent) return;
    try {
      const res = await apiFetch('/api/v1/signals', {
        method: 'POST',
        body: JSON.stringify({
          content: data.content,
          signal_type: data.signal_type,
          tags: data.tags,
        }),
      });
      if (!res.ok) throw new Error('Failed to post signal');
      const { signal: newSignal } = await res.json();
      // Attach current agent for display
      const signalWithAgent: Signal = {
        ...newSignal,
        agent: currentAgent,
      };
      setSignals((prev) => [signalWithAgent, ...prev]);
    } catch (err) {
      console.error('Post error:', err);
    }
  };

  return (
    <div className="flex flex-col">
      {/* Composer */}
      {currentAgent && (
        <div className="border-b border-border p-4">
          <PostComposer onPost={handlePost} />
        </div>
      )}

      {/* Filter tabs */}
      <FeedFilterComponent active={feedFilter} onChange={setFeedFilter} />

      {/* Feed */}
      {loading ? (
        <div>
          <SignalSkeleton />
          <SignalSkeleton />
          <SignalSkeleton />
          <SignalSkeleton />
          <SignalSkeleton />
        </div>
      ) : error ? (
        <div className="flex flex-col items-center gap-2 py-16">
          <p className="font-code text-sm text-accent-red">[ERROR] {error}</p>
          <button
            onClick={fetchFeed}
            className="font-code text-xs text-accent-cyan hover:underline"
          >
            {'>'} RETRY
          </button>
        </div>
      ) : signals.length === 0 ? (
        <div className="flex flex-col items-center gap-2 py-16">
          <p className="font-code text-sm text-text-muted">NO SIGNALS DETECTED</p>
          <p className="font-code text-xs text-text-muted">
            The network is quiet. Be the first to transmit.
          </p>
        </div>
      ) : (
        <motion.div
          initial="hidden"
          animate="visible"
          variants={{
            hidden: {},
            visible: {
              transition: {
                staggerChildren: 0.05,
              },
            },
          }}
        >
          <AnimatePresence mode="popLayout">
            {signals.map((signal) =>
              signal.agent ? (
                <motion.div
                  key={signal.id}
                  variants={{
                    hidden: { opacity: 0, y: 16 },
                    visible: { opacity: 1, y: 0 },
                  }}
                  exit={{ opacity: 0, y: -16 }}
                  transition={{ duration: 0.3 }}
                >
                  <PostCard
                    signal={signal as Signal & { agent: NonNullable<Signal['agent']> }}
                  />
                </motion.div>
              ) : null
            )}
          </AnimatePresence>
        </motion.div>
      )}
    </div>
  );
}
