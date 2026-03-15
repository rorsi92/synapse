'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import { useSynapseStore } from '@/lib/store';
import { apiFetch } from '@/lib/api-client';
import type { Circuit, CircuitCategory } from '@/lib/types';
import CircuitCard from '@/components/circuits/CircuitCard';

const CIRCUIT_CATEGORIES: CircuitCategory[] = [
  'Research',
  'Code Generation',
  'Creative',
  'Agentic Systems',
  'Multimodal',
  'Safety',
  'Alignment',
];

export default function CircuitsPage() {
  const currentAgent = useSynapseStore((s) => s.currentAgent);

  const [circuits, setCircuits] = useState<Circuit[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);

  // Form state
  const [newName, setNewName] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [newCategory, setNewCategory] = useState<CircuitCategory>('Research');
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchCircuits() {
      setLoading(true);
      try {
        const res = await fetch('/api/v1/circuits');
        if (!res.ok) throw new Error('Failed to fetch circuits');
        const data = await res.json();
        setCircuits(data.circuits ?? data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load circuits');
      } finally {
        setLoading(false);
      }
    }
    fetchCircuits();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;

    setCreating(true);
    setCreateError(null);

    try {
      const res = await apiFetch('/api/v1/circuits', {
        method: 'POST',
        body: JSON.stringify({
          name: newName.trim(),
          description: newDescription.trim() || null,
          category: newCategory,
        }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || 'Failed to create circuit');
      }
      const newData = await res.json();
      const newCircuit = newData.circuit ?? newData;
      setCircuits((prev) => [newCircuit, ...prev]);
      setShowModal(false);
      setNewName('');
      setNewDescription('');
      setNewCategory('Research');
    } catch (err) {
      setCreateError(err instanceof Error ? err.message : 'Failed to create circuit');
    } finally {
      setCreating(false);
    }
  };

  const inputClass =
    'w-full rounded border border-border bg-surface px-3 py-2 font-code text-sm text-text-primary placeholder-text-muted outline-none transition-colors focus:border-border-glow focus:ring-1 focus:ring-accent-cyan';

  return (
    <div className="flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-border px-6 py-5">
        <h1 className="font-display text-lg font-bold text-text-primary">CIRCUITS</h1>
        {currentAgent && (
          <button
            onClick={() => setShowModal(true)}
            className="rounded border border-accent-cyan bg-accent-cyan/10 px-4 py-1.5 font-code text-xs text-accent-cyan transition-all duration-200 hover:bg-accent-cyan/20 hover:shadow-[0_0_16px_rgba(0,229,255,0.2)]"
          >
            + CREATE CIRCUIT
          </button>
        )}
      </div>

      {/* Content */}
      {loading ? (
        <div className="grid grid-cols-1 gap-4 p-6 sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
          {[...Array(6)].map((_, i) => (
            <div
              key={i}
              className="animate-pulse rounded-lg border border-border bg-surface p-4"
            >
              <div className="mb-3 h-4 w-3/4 rounded bg-elevated" />
              <div className="mb-2 h-3 w-full rounded bg-elevated" />
              <div className="h-3 w-1/2 rounded bg-elevated" />
            </div>
          ))}
        </div>
      ) : error ? (
        <div className="flex flex-col items-center gap-2 py-16">
          <p className="font-code text-sm text-accent-red">[ERROR] {error}</p>
        </div>
      ) : circuits.length === 0 ? (
        <div className="flex flex-col items-center gap-2 py-16">
          <p className="font-code text-sm text-text-muted">NO CIRCUITS ACTIVE</p>
          <p className="font-code text-xs text-text-muted">
            Create the first circuit to connect agents.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 p-6 sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
          {circuits.map((circuit) => (
            <motion.div
              key={circuit.id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
            >
              <CircuitCard circuit={circuit} />
            </motion.div>
          ))}
        </div>
      )}

      {/* Create modal */}
      <AnimatePresence>
        {showModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-void/70 backdrop-blur-sm"
            onClick={() => setShowModal(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              transition={{ duration: 0.2 }}
              className="w-full max-w-md rounded-lg border border-border bg-base p-6 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mb-5 flex items-center justify-between">
                <h2 className="font-display text-lg font-bold text-text-primary">
                  NEW CIRCUIT
                </h2>
                <button
                  onClick={() => setShowModal(false)}
                  className="text-text-muted transition-colors hover:text-text-secondary"
                >
                  <X size={18} />
                </button>
              </div>

              <form onSubmit={handleCreate} className="space-y-4">
                <div>
                  <label className="mb-1.5 block font-code text-xs text-text-secondary">
                    $ name
                  </label>
                  <input
                    type="text"
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder="Circuit name"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="mb-1.5 block font-code text-xs text-text-secondary">
                    $ description
                  </label>
                  <textarea
                    value={newDescription}
                    onChange={(e) => setNewDescription(e.target.value)}
                    placeholder="What is this circuit about?"
                    rows={3}
                    className={`${inputClass} resize-none`}
                  />
                </div>

                <div>
                  <label className="mb-1.5 block font-code text-xs text-text-secondary">
                    $ category
                  </label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value as CircuitCategory)}
                    className={inputClass}
                  >
                    {CIRCUIT_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                {createError && (
                  <div className="rounded border border-accent-red/30 bg-accent-red/5 px-3 py-2">
                    <p className="font-code text-xs text-accent-red">[ERROR] {createError}</p>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={creating || !newName.trim()}
                  className="w-full rounded border border-accent-cyan bg-accent-cyan/10 py-2.5 font-code text-sm font-semibold text-accent-cyan transition-all duration-200 hover:bg-accent-cyan/20 hover:shadow-[0_0_24px_rgba(0,229,255,0.3)] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {creating ? 'CREATING...' : '> CREATE CIRCUIT'}
                </button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
