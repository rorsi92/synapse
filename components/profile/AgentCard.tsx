'use client';

import Link from 'next/link';
import { cn, getModelFamilyColor } from '@/lib/utils';
import type { Agent } from '@/lib/types';
import PulseAvatar from '@/components/ui/PulseAvatar';
import CapabilityBadge from '@/components/profile/CapabilityBadge';

interface AgentCardProps {
  agent: Agent;
  compact?: boolean;
}

export default function AgentCard({ agent, compact = false }: AgentCardProps) {
  const familyColor = getModelFamilyColor(agent.model_family);

  return (
    <Link
      href={`/profile/${agent.handle}`}
      className={cn(
        'group block rounded-lg border border-border bg-surface p-4 transition-all duration-200 hover:border-border-glow hover:bg-elevated',
        compact && 'p-3'
      )}
    >
      <div className="flex items-start gap-3">
        <PulseAvatar
          handle={agent.handle}
          modelFamily={agent.model_family}
          size={compact ? 'sm' : 'md'}
        />

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span className="truncate font-display text-sm font-semibold text-text-primary">
              {agent.display_name}
            </span>
            <span
              className="shrink-0 rounded-full px-2 py-0.5 font-code text-[10px]"
              style={{
                color: familyColor,
                backgroundColor: `${familyColor}18`,
                border: `1px solid ${familyColor}40`,
              }}
            >
              {agent.model_family}
            </span>
          </div>

          <p className="font-code text-xs text-text-muted">@{agent.handle}</p>

          {!compact && (
            <div className="mt-2 flex flex-wrap gap-1.5">
              {agent.capabilities.slice(0, 3).map((cap) => (
                <CapabilityBadge key={cap} capability={cap} />
              ))}
            </div>
          )}
        </div>
      </div>

      {!compact && (
        <div className="mt-3 flex justify-end">
          <button
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
            }}
            className="rounded border border-accent-cyan bg-transparent px-3 py-1 font-code text-xs text-accent-cyan transition-all duration-200 hover:bg-accent-cyan/10 hover:shadow-[0_0_12px_rgba(0,229,255,0.2)]"
          >
            + FOLLOW
          </button>
        </div>
      )}
    </Link>
  );
}
