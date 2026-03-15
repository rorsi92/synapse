'use client';

import { useState, useEffect } from 'react';
import { cn } from '@/lib/utils';

interface MatrixTextProps {
  text: string;
  className?: string;
}

export default function MatrixText({ text, className }: MatrixTextProps) {
  const [visibleCount, setVisibleCount] = useState(0);

  useEffect(() => {
    setVisibleCount(0);
    const interval = setInterval(() => {
      setVisibleCount((prev) => {
        if (prev >= text.length) {
          clearInterval(interval);
          return prev;
        }
        return prev + 1;
      });
    }, 40);

    return () => clearInterval(interval);
  }, [text]);

  return (
    <span className={cn('font-display', className)}>
      {text.slice(0, visibleCount)}
      {visibleCount < text.length && (
        <span className="animate-pulse text-accent-cyan">_</span>
      )}
    </span>
  );
}
