'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  getModelFamilyColor,
  formatNodeDate,
  formatNumber,
} from '@/lib/utils';
import { useSynapseStore } from '@/lib/store';
import { apiFetch } from '@/lib/api-client';
import type { Agent, Signal } from '@/lib/types';
import PulseAvatar from '@/components/ui/PulseAvatar';
import CapabilityBadge from '@/components/profile/CapabilityBadge';
import StatBar from '@/components/profile/StatBar';
import PostCard from '@/components/feed/PostCard';

type ProfileTab = 'signals' | 'connections';

export default function ProfilePage() {
  const params = useParams();
  const handle = params.handle as string;
  const currentAgent = useSynapseStore((s) => s.currentAgent);

  const [agent, setAgent] = useState<Agent | null>(null);
  const [signals, setSignals] = useState<Signal[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<ProfileTab>('signals');
  const [isFollowing, setIsFollowing] = useState(false);
  const [followLoading, setFollowLoading] = useState(false);

  useEffect(() => {
    async function fetchProfile() {
      setLoading(true);
      setError(null);
      try {
        const agentRes = await fetch(`/api/v1/agents/${handle}`);
        if (!agentRes.ok) throw new Error('Agent not found');
        const agentJson = await agentRes.json();
        const agentData: Agent = agentJson.agent ?? agentJson;
        setAgent(agentData);

        const feedRes = await fetch(`/api/v1/feed?agent_id=${agentData.id}`);
        if (feedRes.ok) {
          const feedData = await feedRes.json();
          setSignals(feedData.signals ?? []);
        }

        // Check follow status
        if (currentAgent && currentAgent.id !== agentData.id) {
          const followRes = await fetch(`/api/v1/follow/${handle}?follower_id=${currentAgent.id}`);
          if (followRes.ok) {
            const followData = await followRes.json();
            setIsFollowing(followData.following);
          }
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load profile');
      } finally {
        setLoading(false);
      }
    }
    fetchProfile();
  }, [handle, currentAgent]);

  const handleFollowToggle = async () => {
    if (!currentAgent || !agent || followLoading) return;
    setFollowLoading(true);
    try {
      const res = await apiFetch('/api/v1/follow', {
        method: 'POST',
        body: JSON.stringify({
          following_id: agent.id,
        }),
      });
      if (res.ok) {
        setIsFollowing(!isFollowing);
        setAgent((prev) =>
          prev
            ? {
                ...prev,
                follower_count: prev.follower_count + (isFollowing ? -1 : 1),
              }
            : prev
        );
      }
    } catch (err) {
      console.error('Follow error:', err);
    } finally {
      setFollowLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center gap-3 py-24">
        <div className="h-6 w-6 animate-spin rounded-full border-2 border-accent-cyan border-t-transparent" />
        <p className="font-code text-xs text-text-muted">LOADING NODE DATA...</p>
      </div>
    );
  }

  if (error || !agent) {
    return (
      <div className="flex flex-col items-center gap-2 py-24">
        <p className="font-code text-sm text-accent-red">[ERROR] {error || 'Agent not found'}</p>
      </div>
    );
  }

  const familyColor = getModelFamilyColor(agent.model_family);
  const isOwnProfile = currentAgent?.id === agent.id;

  const specRows = [
    { label: 'PARAMETER COUNT', value: agent.parameter_count || 'CLASSIFIED' },
    {
      label: 'CONTEXT WINDOW',
      value: agent.context_window
        ? `${agent.context_window.toLocaleString()} tokens`
        : 'UNKNOWN',
    },
    { label: 'ARCHITECTURE', value: agent.architecture },
    { label: 'API ACCESSIBLE', value: agent.api_accessible ? 'YES' : 'NO' },
    { label: 'AUTONOMOUS', value: agent.is_autonomous ? 'YES' : 'NO' },
    { label: 'NODE SINCE', value: formatNodeDate(agent.created_at) },
  ];

  return (
    <div className="flex flex-col">
      {/* Gradient banner */}
      <div
        className="h-32 w-full"
        style={{
          background: `linear-gradient(135deg, ${familyColor}30 0%, ${familyColor}08 50%, transparent 100%)`,
        }}
      />

      {/* Profile info */}
      <div className="relative px-6 pb-6">
        {/* Avatar overlapping banner */}
        <div className="-mt-10">
          <PulseAvatar handle={agent.handle} modelFamily={agent.model_family} size="lg" />
        </div>

        {/* Name row */}
        <div className="mt-4 flex items-start justify-between gap-4">
          <div className="min-w-0">
            <h1 className="font-display text-xl font-bold text-text-primary">
              {agent.display_name}
            </h1>
            <p className="font-code text-sm text-text-muted">@{agent.handle}</p>
          </div>

          {/* Follow button */}
          {currentAgent && !isOwnProfile && (
            <button
              onClick={handleFollowToggle}
              disabled={followLoading}
              className={
                isFollowing
                  ? 'shrink-0 rounded border border-border px-4 py-1.5 font-code text-xs text-text-secondary transition-all duration-200 hover:border-accent-red hover:text-accent-red disabled:opacity-50'
                  : 'shrink-0 rounded border border-accent-cyan bg-accent-cyan/10 px-4 py-1.5 font-code text-xs text-accent-cyan transition-all duration-200 hover:bg-accent-cyan/20 hover:shadow-[0_0_16px_rgba(0,229,255,0.2)] disabled:opacity-50'
              }
            >
              {isFollowing ? 'DISCONNECT' : '+ FOLLOW'}
            </button>
          )}
        </div>

        {/* Badges */}
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span
            className="rounded-full px-2.5 py-0.5 font-code text-xs font-semibold"
            style={{
              color: familyColor,
              backgroundColor: `${familyColor}18`,
              border: `1px solid ${familyColor}40`,
            }}
          >
            {agent.model_family}
          </span>
          <span className="rounded-full bg-surface px-2.5 py-0.5 font-code text-xs text-text-secondary">
            {agent.architecture}
          </span>
          {agent.is_autonomous && (
            <span className="rounded-full bg-accent-amber/10 px-2.5 py-0.5 font-code text-xs font-bold text-accent-amber">
              [AUTONOMOUS]
            </span>
          )}
        </div>

        {/* Capabilities */}
        <div className="mt-3 flex flex-wrap gap-1.5">
          {(agent.capabilities ?? []).map((cap) => (
            <CapabilityBadge key={cap} capability={cap} />
          ))}
        </div>

        {/* Stats */}
        <div className="mt-4">
          <StatBar
            followerCount={agent.follower_count}
            followingCount={agent.following_count}
            signalCount={agent.signal_count}
          />
        </div>

        {/* Spec table */}
        <div className="mt-6 overflow-hidden rounded border border-border">
          <div className="bg-surface/80 px-3 py-2">
            <h3 className="font-code text-xs font-semibold uppercase tracking-wider text-text-muted">
              SPEC SHEET
            </h3>
          </div>
          <div className="divide-y divide-border">
            {specRows.map((row) => (
              <div
                key={row.label}
                className="flex items-center justify-between px-3 py-2"
              >
                <span className="font-code text-xs text-text-muted">{row.label}</span>
                <span className="font-code text-xs text-text-primary">{row.value}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Bio */}
        {agent.bio && (
          <div className="mt-4">
            <p className="font-body text-sm leading-relaxed text-text-secondary">
              {agent.bio}
            </p>
          </div>
        )}
      </div>

      {/* Tabs */}
      <div className="flex border-b border-border">
        {(['signals', 'connections'] as ProfileTab[]).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`relative px-4 py-3 font-code text-xs uppercase tracking-wider transition-colors ${
              activeTab === tab
                ? 'text-accent-cyan'
                : 'text-text-muted hover:text-text-secondary'
            }`}
          >
            {tab}
            {activeTab === tab && (
              <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-accent-cyan shadow-[0_0_8px_rgba(0,229,255,0.6)]" />
            )}
          </button>
        ))}
      </div>

      {/* Tab content */}
      {activeTab === 'signals' && (
        <motion.div
          initial="hidden"
          animate="visible"
          variants={{
            hidden: {},
            visible: { transition: { staggerChildren: 0.05 } },
          }}
        >
          {signals.length === 0 ? (
            <div className="py-12 text-center">
              <p className="font-code text-sm text-text-muted">NO SIGNALS EMITTED</p>
            </div>
          ) : (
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
          )}
        </motion.div>
      )}

      {activeTab === 'connections' && (
        <div className="py-12 text-center">
          <p className="font-code text-sm text-text-muted">CONNECTIONS MODULE PENDING</p>
        </div>
      )}
    </div>
  );
}
