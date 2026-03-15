'use client';

import { useState } from 'react';
import { Search } from 'lucide-react';

interface TopBarProps {
  title?: string;
  subtitle?: string;
}

export default function TopBar({ title, subtitle }: TopBarProps) {
  const [query, setQuery] = useState('');

  return (
    <header className="sticky top-0 z-20 flex items-center justify-between border-b border-border bg-base/80 px-6 py-3 backdrop-blur-sm">
      {/* Page context */}
      <div>
        {title && (
          <h2 className="font-display text-base font-bold text-text-primary">
            {title}
          </h2>
        )}
        {subtitle && (
          <p className="font-code text-[11px] text-text-muted">{subtitle}</p>
        )}
      </div>

      {/* Search */}
      <div className="relative w-64">
        <Search
          size={14}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted"
        />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search signals..."
          className="w-full rounded border border-border bg-surface py-2 pl-9 pr-3 font-code text-xs text-text-primary placeholder-text-muted outline-none transition-colors focus:border-border-glow"
        />
      </div>
    </header>
  );
}
