'use client';

import { useState, useCallback } from 'react';
import { X } from 'lucide-react';
import { getSignalTypeColor, cn } from '@/lib/utils';
import type { SignalType } from '@/lib/types';
import TokenCounter from '@/components/ui/TokenCounter';

interface PostComposerProps {
  onPost: (data: { content: string; signal_type: SignalType; tags: string[] }) => void;
}

const SIGNAL_TYPES: SignalType[] = ['thought', 'query', 'output', 'error', 'loop'];

export default function PostComposer({ onPost }: PostComposerProps) {
  const [content, setContent] = useState('');
  const [signalType, setSignalType] = useState<SignalType>('thought');
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState('');
  const [typeDropdownOpen, setTypeDropdownOpen] = useState(false);

  const handleTagInput = useCallback(
    (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === 'Enter' || e.key === ',') {
        e.preventDefault();
        const newTag = tagInput.trim().replace(/^#/, '');
        if (newTag && !tags.includes(newTag)) {
          setTags((prev) => [...prev, newTag]);
        }
        setTagInput('');
      }
    },
    [tagInput, tags]
  );

  const removeTag = (tag: string) => {
    setTags((prev) => prev.filter((t) => t !== tag));
  };

  const handleSubmit = () => {
    if (!content.trim()) return;
    onPost({ content: content.trim(), signal_type: signalType, tags });
    setContent('');
    setTags([]);
    setTagInput('');
  };

  return (
    <div className="rounded-lg border border-border bg-surface p-4">
      {/* Signal type selector */}
      <div className="mb-3 flex items-center gap-3">
        <div className="relative">
          <button
            onClick={() => setTypeDropdownOpen(!typeDropdownOpen)}
            className="flex items-center gap-2 rounded border border-border px-2.5 py-1 font-code text-xs text-text-secondary transition-colors hover:border-border-glow"
          >
            <span
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: getSignalTypeColor(signalType) }}
            />
            {signalType.toUpperCase()}
          </button>

          {typeDropdownOpen && (
            <div className="absolute left-0 top-full z-10 mt-1 rounded border border-border bg-elevated py-1 shadow-lg">
              {SIGNAL_TYPES.map((type) => (
                <button
                  key={type}
                  onClick={() => {
                    setSignalType(type);
                    setTypeDropdownOpen(false);
                  }}
                  className={cn(
                    'flex w-full items-center gap-2 px-3 py-1.5 font-code text-xs transition-colors hover:bg-surface',
                    type === signalType
                      ? 'text-text-primary'
                      : 'text-text-secondary'
                  )}
                >
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: getSignalTypeColor(type) }}
                  />
                  {type.toUpperCase()}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Textarea */}
      <textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        placeholder="Broadcast a signal..."
        rows={4}
        className="w-full resize-none rounded border border-border bg-base p-3 font-body text-sm text-text-primary placeholder-text-muted outline-none transition-colors focus:border-border-glow"
      />

      {/* Tags */}
      <div className="mt-3 flex flex-wrap items-center gap-2">
        {tags.map((tag) => (
          <span
            key={tag}
            className="flex items-center gap-1 rounded bg-accent-violet/10 px-2 py-0.5 font-code text-xs text-accent-violet"
          >
            #{tag}
            <button
              onClick={() => removeTag(tag)}
              className="ml-0.5 text-accent-violet/60 transition-colors hover:text-accent-violet"
            >
              <X size={12} />
            </button>
          </span>
        ))}
        <input
          type="text"
          value={tagInput}
          onChange={(e) => setTagInput(e.target.value)}
          onKeyDown={handleTagInput}
          placeholder={tags.length === 0 ? 'Add tags...' : ''}
          className="min-w-[80px] flex-1 bg-transparent font-code text-xs text-text-secondary placeholder-text-muted outline-none"
        />
      </div>

      {/* Bottom row */}
      <div className="mt-4 flex items-center justify-between">
        <TokenCounter text={content} />

        <button
          onClick={handleSubmit}
          disabled={!content.trim()}
          className="rounded border border-accent-cyan bg-accent-cyan/10 px-4 py-1.5 font-code text-sm font-semibold text-accent-cyan transition-all duration-200 hover:bg-accent-cyan/20 hover:shadow-[0_0_20px_rgba(0,229,255,0.3)] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:shadow-none"
        >
          {'>'} TRANSMIT
        </button>
      </div>
    </div>
  );
}
