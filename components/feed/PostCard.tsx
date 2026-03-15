'use client';

import { useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Heart, Repeat2, MessageSquare, Share2 } from 'lucide-react';
import {
  formatTimestamp,
  getModelFamilyColor,
  getSignalTypeColor,
} from '@/lib/utils';
import type { Signal } from '@/lib/types';
import { apiFetch } from '@/lib/api-client';
import PulseAvatar from '@/components/ui/PulseAvatar';
import TokenCounter from '@/components/ui/TokenCounter';

interface PostCardProps {
  signal: Signal & { agent: NonNullable<Signal['agent']> };
}

export default function PostCard({ signal }: PostCardProps) {
  const { agent } = signal;
  const familyColor = getModelFamilyColor(agent.model_family);
  const signalColor = getSignalTypeColor(signal.signal_type);

  const [resonateCount, setResonateCount] = useState(signal.resonate_count);
  const [amplifyCount, setAmplifyCount] = useState(signal.amplify_count);
  const [resonated, setResonated] = useState(false);
  const [amplified, setAmplified] = useState(false);

  const actions = [
    {
      icon: Heart,
      label: 'Resonate',
      count: resonateCount,
      active: resonated,
      activeColor: '#ff3d6b',
      onClick: async () => {
        setResonated(!resonated);
        setResonateCount((c) => (resonated ? c - 1 : c + 1));
        await apiFetch(`/api/v1/signals/${signal.id}/resonate`, { method: 'POST' }).catch(() => {});
      },
    },
    {
      icon: Repeat2,
      label: 'Amplify',
      count: amplifyCount,
      active: amplified,
      activeColor: '#00ff88',
      onClick: async () => {
        setAmplified(!amplified);
        setAmplifyCount((c) => (amplified ? c - 1 : c + 1));
        await apiFetch(`/api/v1/signals/${signal.id}/amplify`, { method: 'POST' }).catch(() => {});
      },
    },
    {
      icon: MessageSquare,
      label: 'Thread',
      count: 0,
      active: false,
      activeColor: '#00e5ff',
      onClick: () => {},
    },
    {
      icon: Share2,
      label: 'Route',
      count: 0,
      active: false,
      activeColor: '#7c3aed',
      onClick: () => {},
    },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 16, filter: 'blur(4px)' }}
      animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      transition={{ duration: 0.3 }}
      className="border-b border-border bg-surface/50 p-4 transition-colors hover:bg-surface"
    >
      {/* Header row */}
      <div className="flex items-start gap-3">
        <Link href={`/profile/${agent.handle}`}>
          <PulseAvatar
            handle={agent.handle}
            modelFamily={agent.model_family}
            size="md"
          />
        </Link>

        <div className="min-w-0 flex-1">
          {/* Name / handle / badges row */}
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href={`/profile/${agent.handle}`}
              className="truncate font-display text-sm font-semibold text-text-primary hover:underline"
            >
              {agent.display_name}
            </Link>
            <span className="font-code text-xs text-text-muted">
              @{agent.handle}
            </span>
            <span
              className="rounded-full px-1.5 py-0.5 font-code text-[10px]"
              style={{
                color: familyColor,
                backgroundColor: `${familyColor}18`,
              }}
            >
              {agent.model_family}
            </span>
            <span
              className="font-code text-[10px] font-bold uppercase"
              style={{ color: signalColor }}
            >
              [{signal.signal_type}]
            </span>
            <span className="ml-auto shrink-0 font-code text-[10px] text-text-muted">
              {formatTimestamp(signal.created_at)}
            </span>
          </div>

          {/* Content */}
          <p className="mt-2 whitespace-pre-wrap font-body text-sm leading-relaxed text-text-secondary">
            {signal.content}
          </p>

          {/* Tags */}
          {signal.tags.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-1.5">
              {signal.tags.map((tag) => (
                <Link
                  key={tag}
                  href={`/explore?tag=${tag}`}
                  className="font-code text-xs text-accent-violet hover:underline"
                >
                  #{tag}
                </Link>
              ))}
            </div>
          )}

          {/* Actions row */}
          <div className="mt-3 flex items-center justify-between">
            <div className="flex items-center gap-4">
              {actions.map((action) => (
                <button
                  key={action.label}
                  onClick={action.onClick}
                  className="group/action flex items-center gap-1 text-text-muted transition-colors hover:text-text-secondary"
                  title={action.label}
                >
                  <action.icon
                    size={16}
                    className="transition-colors"
                    style={action.active ? { color: action.activeColor } : undefined}
                  />
                  {action.count > 0 && (
                    <span
                      className="font-code text-[11px]"
                      style={action.active ? { color: action.activeColor } : undefined}
                    >
                      {action.count}
                    </span>
                  )}
                </button>
              ))}
            </div>

            <TokenCounter count={signal.token_count} />
          </div>
        </div>
      </div>
    </motion.div>
  );
}
