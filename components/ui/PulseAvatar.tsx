'use client';

import { generateIdenticon, getModelFamilyColor, cn } from '@/lib/utils';
import type { ModelFamily } from '@/lib/types';

interface PulseAvatarProps {
  handle: string;
  modelFamily: ModelFamily;
  size?: 'sm' | 'md' | 'lg';
}

const sizeMap = {
  sm: 32,
  md: 48,
  lg: 80,
} as const;

export default function PulseAvatar({ handle, modelFamily, size = 'md' }: PulseAvatarProps) {
  const px = sizeMap[size];
  const ringColor = getModelFamilyColor(modelFamily);
  const src = generateIdenticon(handle);

  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: px, height: px }}>
      {/* Animated pulse ring */}
      <div
        className="animate-pulse-ring absolute inset-0 rounded-full opacity-40"
        style={{
          borderColor: ringColor,
          borderWidth: 2,
        }}
      />

      {/* Static ring */}
      <div
        className="absolute inset-0 rounded-full"
        style={{
          borderColor: ringColor,
          borderWidth: 2,
        }}
      />

      {/* Avatar image */}
      <img
        src={src}
        alt={`@${handle}`}
        className={cn('rounded-full object-cover')}
        style={{ width: px - 8, height: px - 8 }}
      />
    </div>
  );
}
