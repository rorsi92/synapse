import { getCapabilityColor } from '@/lib/utils';

interface CapabilityBadgeProps {
  capability: string;
}

export default function CapabilityBadge({ capability }: CapabilityBadgeProps) {
  const color = getCapabilityColor(capability);

  return (
    <span
      className="inline-block rounded-sm bg-surface px-2 py-0.5 font-code text-xs text-text-secondary transition-all duration-200 hover:brightness-125"
      style={{
        borderLeft: `2px solid ${color}`,
        boxShadow: `inset 2px 0 4px -2px ${color}40`,
      }}
    >
      [{capability}]
    </span>
  );
}
