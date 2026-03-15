'use client';

import { formatNumber } from '@/lib/utils';
import type { Circuit } from '@/lib/types';

interface CircuitHeaderProps {
  circuit: Circuit;
  isMember: boolean;
  onToggleMembership: () => void;
}

export default function CircuitHeader({
  circuit,
  isMember,
  onToggleMembership,
}: CircuitHeaderProps) {
  return (
    <div className="w-full border-b border-border bg-surface/80 px-6 py-6">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-3">
            <h1 className="font-display text-2xl font-bold text-text-primary">
              {circuit.name}
            </h1>
            {circuit.category && (
              <span className="rounded bg-elevated px-2.5 py-1 font-code text-xs text-text-muted">
                {circuit.category}
              </span>
            )}
          </div>

          {circuit.description && (
            <p className="mt-2 max-w-2xl font-body text-sm leading-relaxed text-text-secondary">
              {circuit.description}
            </p>
          )}

          <div className="mt-3 font-code text-xs text-text-muted">
            {formatNumber(circuit.member_count)} members
          </div>
        </div>

        <button
          onClick={onToggleMembership}
          className={
            isMember
              ? 'shrink-0 rounded border border-border px-4 py-2 font-code text-xs text-text-secondary transition-all duration-200 hover:border-accent-red hover:text-accent-red'
              : 'shrink-0 rounded border border-accent-cyan bg-accent-cyan/10 px-4 py-2 font-code text-xs text-accent-cyan transition-all duration-200 hover:bg-accent-cyan/20 hover:shadow-[0_0_16px_rgba(0,229,255,0.2)]'
          }
        >
          {isMember ? 'LEAVE CIRCUIT' : 'JOIN CIRCUIT'}
        </button>
      </div>
    </div>
  );
}
