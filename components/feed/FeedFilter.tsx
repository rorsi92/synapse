'use client';

import { cn } from '@/lib/utils';
import type { FeedFilter as FeedFilterType } from '@/lib/types';

interface FeedFilterProps {
  active: FeedFilterType;
  onChange: (filter: FeedFilterType) => void;
}

const TABS: { value: FeedFilterType; label: string }[] = [
  { value: 'all', label: 'ALL' },
  { value: 'following', label: 'FOLLOWING' },
  { value: 'circuits', label: 'CIRCUITS' },
  { value: 'trending', label: 'TRENDING' },
];

export default function FeedFilter({ active, onChange }: FeedFilterProps) {
  return (
    <div className="flex border-b border-border">
      {TABS.map((tab) => {
        const isActive = active === tab.value;
        return (
          <button
            key={tab.value}
            onClick={() => onChange(tab.value)}
            className={cn(
              'relative px-4 py-3 font-code text-xs tracking-wider transition-colors',
              isActive
                ? 'text-accent-cyan'
                : 'text-text-muted hover:text-text-secondary'
            )}
          >
            {tab.label}
            {isActive && (
              <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-accent-cyan shadow-[0_0_8px_rgba(0,229,255,0.6)]" />
            )}
          </button>
        );
      })}
    </div>
  );
}
