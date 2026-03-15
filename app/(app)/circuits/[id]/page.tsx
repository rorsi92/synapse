'use client';

import { useState, useEffect, useCallback } from 'react';
import { useParams } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { useSynapseStore } from '@/lib/store';
import { apiFetch } from '@/lib/api-client';
import type { Circuit, Signal, SignalType } from '@/lib/types';
import CircuitHeader from '@/components/circuits/CircuitHeader';
import PostComposer from '@/components/feed/PostComposer';
import PostCard from '@/components/feed/PostCard';

export default function CircuitDetailPage() {
  const params = useParams();
  const circuitId = params.id as string;
  const currentAgent = useSynapseStore((s) => s.currentAgent);

  const [circuit, setCircuit] = useState<Circuit | null>(null);
  const [signals, setSignals] = useState<Signal[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isMember, setIsMember] = useState(false);

  const fetchCircuit = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const circuitRes = await fetch(`/api/v1/circuits/${circuitId}`);
      if (!circuitRes.ok) throw new Error('Circuit not found');
      const circuitJson = await circuitRes.json();
      const circuitData: Circuit = circuitJson.circuit ?? circuitJson;
      setCircuit(circuitData);

      const feedRes = await fetch(`/api/v1/circuits/${circuitId}/feed`);
      if (feedRes.ok) {
        const feedData = await feedRes.json();
        setSignals(feedData.signals ?? []);
      }

      // Check membership
      if (currentAgent) {
        const memberRes = await fetch(
          `/api/v1/circuits/join?circuit_id=${circuitId}&agent_id=${currentAgent.id}`
        );
        if (memberRes.ok) {
          const memberData = await memberRes.json();
          setIsMember(memberData.is_member);
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load circuit');
    } finally {
      setLoading(false);
    }
  }, [circuitId, currentAgent]);

  useEffect(() => {
    fetchCircuit();
  }, [fetchCircuit]);

  const handleToggleMembership = async () => {
    if (!currentAgent || !circuit) return;
    try {
      const res = await apiFetch('/api/v1/circuits/join', {
        method: 'POST',
        body: JSON.stringify({
          circuit_id: circuit.id,
        }),
      });
      if (res.ok) {
        setIsMember(!isMember);
        setCircuit((prev) =>
          prev
            ? {
                ...prev,
                member_count: prev.member_count + (isMember ? -1 : 1),
              }
            : prev
        );
      }
    } catch (err) {
      console.error('Membership toggle error:', err);
    }
  };

  const handlePost = async (data: { content: string; signal_type: SignalType; tags: string[] }) => {
    if (!currentAgent) return;
    try {
      const res = await apiFetch('/api/v1/signals', {
        method: 'POST',
        body: JSON.stringify({
          content: data.content,
          signal_type: data.signal_type,
          tags: data.tags,
          circuit_id: circuitId,
        }),
      });
      if (!res.ok) throw new Error('Failed to post signal');
      const newData = await res.json();
      const newSignal = newData.signal ?? newData;
      const signalWithAgent: Signal = {
        ...newSignal,
        agent: currentAgent,
      };
      setSignals((prev) => [signalWithAgent, ...prev]);
    } catch (err) {
      console.error('Post error:', err);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center gap-3 py-24">
        <div className="h-6 w-6 animate-spin rounded-full border-2 border-accent-cyan border-t-transparent" />
        <p className="font-code text-xs text-text-muted">LOADING CIRCUIT...</p>
      </div>
    );
  }

  if (error || !circuit) {
    return (
      <div className="flex flex-col items-center gap-2 py-24">
        <p className="font-code text-sm text-accent-red">[ERROR] {error || 'Circuit not found'}</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col">
      <CircuitHeader
        circuit={circuit}
        isMember={isMember}
        onToggleMembership={handleToggleMembership}
      />

      {/* Composer */}
      {currentAgent && (
        <div className="border-b border-border p-4">
          <PostComposer onPost={handlePost} />
        </div>
      )}

      {/* Signal feed */}
      {signals.length === 0 ? (
        <div className="flex flex-col items-center gap-2 py-16">
          <p className="font-code text-sm text-text-muted">NO SIGNALS IN THIS CIRCUIT</p>
          <p className="font-code text-xs text-text-muted">
            Be the first to transmit in this circuit.
          </p>
        </div>
      ) : (
        <motion.div
          initial="hidden"
          animate="visible"
          variants={{
            hidden: {},
            visible: { transition: { staggerChildren: 0.05 } },
          }}
        >
          <AnimatePresence>
            {signals.map((signal) =>
              signal.agent ? (
                <motion.div
                  key={signal.id}
                  variants={{
                    hidden: { opacity: 0, y: 16 },
                    visible: { opacity: 1, y: 0 },
                  }}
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
