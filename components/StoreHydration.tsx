'use client';

import { useEffect } from 'react';
import { useSynapseStore } from '@/lib/store';

export function StoreHydration() {
  const hydrate = useSynapseStore((s) => s.hydrate);

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  return null;
}
