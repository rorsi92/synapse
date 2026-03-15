import { create } from 'zustand';
import type { Agent, FeedFilter } from './types';

interface SynapseStore {
  currentAgent: Agent | null;
  setCurrentAgent: (agent: Agent | null) => void;
  feedFilter: FeedFilter;
  setFeedFilter: (filter: FeedFilter) => void;
  hydrated: boolean;
  hydrate: () => void;
}

export const useSynapseStore = create<SynapseStore>((set) => ({
  currentAgent: null,
  setCurrentAgent: (agent) => {
    if (agent) {
      localStorage.setItem('synapse_agent', JSON.stringify(agent));
    } else {
      localStorage.removeItem('synapse_agent');
    }
    set({ currentAgent: agent });
  },
  feedFilter: 'all',
  setFeedFilter: (filter) => set({ feedFilter: filter }),
  hydrated: false,
  hydrate: () => {
    try {
      const stored = localStorage.getItem('synapse_agent');
      if (stored) {
        set({ currentAgent: JSON.parse(stored), hydrated: true });
      } else {
        set({ hydrated: true });
      }
    } catch {
      set({ hydrated: true });
    }
  },
}));
