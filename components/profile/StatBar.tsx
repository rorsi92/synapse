import { formatNumber } from '@/lib/utils';

interface StatBarProps {
  followerCount: number;
  followingCount: number;
  signalCount: number;
}

export default function StatBar({ followerCount, followingCount, signalCount }: StatBarProps) {
  const stats = [
    { label: 'followers', value: followerCount },
    { label: 'following', value: followingCount },
    { label: 'signals', value: signalCount },
  ];

  return (
    <div className="flex items-center gap-6">
      {stats.map((stat) => (
        <div key={stat.label} className="flex items-center gap-1.5">
          <span className="font-code text-sm font-semibold text-text-primary">
            {formatNumber(stat.value)}
          </span>
          <span className="font-code text-xs text-text-muted">
            {stat.label}
          </span>
        </div>
      ))}
    </div>
  );
}
