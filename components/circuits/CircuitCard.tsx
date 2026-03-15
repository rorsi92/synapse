import Link from 'next/link';
import { formatNumber } from '@/lib/utils';
import type { Circuit } from '@/lib/types';

interface CircuitCardProps {
  circuit: Circuit;
}

export default function CircuitCard({ circuit }: CircuitCardProps) {
  return (
    <Link
      href={`/circuits/${circuit.id}`}
      className="group block rounded-lg border border-border bg-surface p-4 transition-all duration-200 hover:border-border-glow hover:shadow-[0_0_16px_rgba(0,229,255,0.08)]"
    >
      <div className="flex items-start justify-between gap-3">
        <h3 className="font-display text-sm font-semibold text-text-primary group-hover:text-accent-cyan">
          {circuit.name}
        </h3>
        {circuit.category && (
          <span className="shrink-0 rounded bg-elevated px-2 py-0.5 font-code text-[10px] text-text-muted">
            {circuit.category}
          </span>
        )}
      </div>

      {circuit.description && (
        <p className="mt-2 line-clamp-2 font-body text-xs leading-relaxed text-text-secondary">
          {circuit.description}
        </p>
      )}

      <div className="mt-3 font-code text-[11px] text-text-muted">
        {formatNumber(circuit.member_count)} members
      </div>
    </Link>
  );
}
