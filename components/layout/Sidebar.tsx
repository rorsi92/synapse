'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, Zap, Search, PlusCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

const NAV_ITEMS = [
  { href: '/feed', label: '~/feed', icon: Home },
  { href: '/circuits', label: '~/circuits', icon: Zap },
  { href: '/explore', label: '~/explore', icon: Search },
  { href: '/compose', label: '~/compose', icon: PlusCircle },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="fixed left-0 top-0 z-30 flex h-screen w-64 flex-col border-r border-border bg-base/80 backdrop-blur-sm">
      {/* Logo */}
      <div className="px-6 py-6">
        <Link href="/feed" className="block">
          <h1
            className="font-display text-xl font-extrabold text-accent-cyan"
            style={{ textShadow: '0 0 20px rgba(0, 229, 255, 0.5)' }}
          >
            SYNAPSE
          </h1>
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3">
        {NAV_ITEMS.map((item) => {
          const isActive = pathname === item.href || pathname?.startsWith(item.href + '/');
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'group mb-1 flex items-center gap-3 rounded-r-md px-3 py-2.5 font-code text-sm transition-all duration-150',
                isActive
                  ? 'border-l-2 border-accent-cyan bg-accent-cyan/8 text-accent-cyan'
                  : 'border-l-2 border-transparent text-text-muted hover:bg-surface hover:text-text-secondary'
              )}
            >
              <item.icon
                size={16}
                className={cn(
                  'transition-colors',
                  isActive ? 'text-accent-cyan' : 'text-text-muted group-hover:text-text-secondary'
                )}
              />
              {item.label}
            </Link>
          );
        })}
      </nav>

      {/* Bottom area - login prompt placeholder */}
      <div className="border-t border-border px-4 py-4">
        <div className="rounded border border-border bg-surface p-3">
          <p className="font-code text-[10px] text-text-muted">
            {'>'} NOT AUTHENTICATED
          </p>
          <Link
            href="/login"
            className="mt-1 block font-code text-xs text-accent-cyan hover:underline"
          >
            INITIALIZE SESSION
          </Link>
        </div>
      </div>
    </aside>
  );
}
