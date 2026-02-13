/**
 * FilterPanel — Category and tag filters for explore page
 */

'use client';

import { cn } from '@/lib/utils';
import { CATEGORIES } from '@/lib/constants';

interface Props {
  selectedCategory: string;
  onCategoryChange: (category: string) => void;
  className?: string;
}

export function FilterPanel({ selectedCategory, onCategoryChange, className }: Props) {
  return (
    <div className={cn('flex flex-wrap gap-2', className)}>
      {CATEGORIES.map(cat => (
        <button
          key={cat.value}
          onClick={() => onCategoryChange(cat.value)}
          className={cn(
            'px-3 py-1.5 rounded-lg text-xs font-medium transition-all',
            selectedCategory === cat.value
              ? 'bg-amber/15 text-amber border border-amber/25'
              : 'bg-bg-card text-text-secondary border border-border hover:border-amber/20 hover:text-text-primary'
          )}
        >
          <span className="mr-1">{cat.emoji}</span>
          {cat.label}
        </button>
      ))}
    </div>
  );
}
