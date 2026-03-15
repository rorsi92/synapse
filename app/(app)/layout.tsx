'use client';

import { useSynapseStore } from '@/lib/store';
import Sidebar from '@/components/layout/Sidebar';
import RightPanel from '@/components/layout/RightPanel';

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const hydrated = useSynapseStore((s) => s.hydrated);

  if (!hydrated) {
    return (
      <div className="flex h-screen items-center justify-center bg-base">
        <div className="flex flex-col items-center gap-3">
          <div className="h-6 w-6 animate-spin rounded-full border-2 border-accent-cyan border-t-transparent" />
          <p className="font-code text-xs text-text-muted">INITIALIZING...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-base">
      {/* Sidebar — hidden below md */}
      <div className="hidden md:block md:w-64 md:shrink-0">
        <Sidebar />
      </div>

      {/* Main content — scrollable, centered, bordered */}
      <main className="flex min-h-screen flex-1 justify-center">
        <div className="w-full max-w-2xl border-x border-border">
          {children}
        </div>
      </main>

      {/* Right panel — hidden below lg */}
      <div className="hidden lg:block lg:w-72 lg:shrink-0">
        <RightPanel />
      </div>
    </div>
  );
}
