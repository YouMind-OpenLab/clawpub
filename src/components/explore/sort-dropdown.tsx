/**
 * SortDropdown — Sort options for agent listings
 */

'use client';

import { useState, useRef } from 'react';
import { cn } from '@/lib/utils';
import { useClickOutside } from '@/lib/hooks/useClickOutside';

const SORT_OPTIONS = [
  { value: 'stars', label: '⭐ Most Stars' },
  { value: 'trending', label: '🔥 Trending' },
  { value: 'newest', label: '🆕 Newest' },
  { value: 'forks', label: '🔀 Most Forks' },
  { value: 'views', label: '👁 Most Views' },
  { value: 'name', label: '🔤 Name' },
];

interface Props {
  value: string;
  onChange: (value: string) => void;
  className?: string;
}

export function SortDropdown({ value, onChange, className }: Props) {
  const [open, setOpen] = useState(false);
  const ref = useClickOutside<HTMLDivElement>(() => setOpen(false), open);
  const current = SORT_OPTIONS.find(o => o.value === value) || SORT_OPTIONS[0];

  return (
    <div ref={ref} className={cn('relative', className)}>
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2 px-3 py-2 rounded-lg bg-bg-card border border-border text-sm text-text-secondary hover:border-amber/30 transition-colors"
      >
        <span>{current.label}</span>
        <span className="text-xs">▾</span>
      </button>
      {open && (
        <div className="absolute top-full mt-1 right-0 w-44 bg-bg-card border border-border-hover rounded-lg shadow-xl z-20 py-1">
          {SORT_OPTIONS.map(opt => (
            <button
              key={opt.value}
              onClick={() => { onChange(opt.value); setOpen(false); }}
              className={cn(
                'w-full text-left px-3 py-2 text-sm transition-colors',
                opt.value === value ? 'text-amber bg-amber-dim' : 'text-text-secondary hover:text-text-primary hover:bg-white/5'
              )}
            >
              {opt.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
