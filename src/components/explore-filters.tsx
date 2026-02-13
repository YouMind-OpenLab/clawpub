'use client';

/**
 * ExploreFilters — Advanced filtering and sorting panel for the explore page
 * 
 * Provides a comprehensive filtering UI with category toggles, tag selection,
 * sort options, personality trait range filters, and a view mode switcher.
 */

import { useState, useCallback, useMemo, useEffect, useRef } from 'react';

// ============================================================================
// Types
// ============================================================================

export interface FilterState {
  search: string;
  category: string;
  tags: string[];
  sort: SortOption;
  viewMode: ViewMode;
  traitFilters: TraitFilter[];
  minStars: number;
  featured: boolean;
  hasFiles: FileFilter[];
}

export type SortOption = 'trending' | 'stars' | 'forks' | 'newest' | 'views' | 'name';
export type ViewMode = 'grid' | 'list' | 'compact';
export type FileFilter = 'SOUL.md' | 'AGENTS.md' | 'TOOLS.md';

export interface TraitFilter {
  trait: string;
  min: number;
  max: number;
}

interface CategoryInfo {
  slug: string;
  name: string;
  emoji: string;
  color: string;
  count: number;
}

interface TagInfo {
  name: string;
  slug: string;
  count: number;
  color: string;
}

interface ExploreFiltersProps {
  filters: FilterState;
  onFiltersChange: (filters: FilterState) => void;
  categories: CategoryInfo[];
  tags: TagInfo[];
  totalResults: number;
  className?: string;
}

// ============================================================================
// Constants
// ============================================================================

const SORT_OPTIONS: { value: SortOption; label: string; icon: string }[] = [
  { value: 'trending', label: 'Trending', icon: '🔥' },
  { value: 'stars', label: 'Most Stars', icon: '⭐' },
  { value: 'forks', label: 'Most Forks', icon: '🔀' },
  { value: 'newest', label: 'Newest', icon: '🆕' },
  { value: 'views', label: 'Most Views', icon: '👁' },
  { value: 'name', label: 'Name A-Z', icon: '🔤' },
];

const TRAIT_INFO: { key: string; label: string; lowLabel: string; highLabel: string; color: string }[] = [
  { key: 'creativity', label: 'Creativity', lowLabel: 'Conventional', highLabel: 'Innovative', color: '#ec4899' },
  { key: 'helpfulness', label: 'Helpfulness', lowLabel: 'Hands-off', highLabel: 'Proactive', color: '#22c55e' },
  { key: 'humor', label: 'Humor', lowLabel: 'Serious', highLabel: 'Playful', color: '#f59e0b' },
  { key: 'formality', label: 'Formality', lowLabel: 'Casual', highLabel: 'Formal', color: '#6366f1' },
  { key: 'verbosity', label: 'Verbosity', lowLabel: 'Concise', highLabel: 'Detailed', color: '#0891b2' },
  { key: 'technical_depth', label: 'Tech Depth', lowLabel: 'High-level', highLabel: 'Deep-dive', color: '#dc2626' },
];

const FILE_OPTIONS: { value: FileFilter; label: string; icon: string }[] = [
  { value: 'SOUL.md', label: 'SOUL.md', icon: '💫' },
  { value: 'AGENTS.md', label: 'AGENTS.md', icon: '📋' },
  { value: 'TOOLS.md', label: 'TOOLS.md', icon: '🔧' },
];

// ============================================================================
// Sub-components
// ============================================================================

function SearchInput({
  value,
  onChange,
  resultCount,
}: {
  value: string;
  onChange: (value: string) => void;
  resultCount: number;
}) {
  const inputRef = useRef<HTMLInputElement>(null);

  // Focus on Ctrl+K / Cmd+K
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  return (
    <div className="relative">
      <svg
        className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted"
        width="16" height="16" viewBox="0 0 16 16" fill="none"
      >
        <circle cx="6.5" cy="6.5" r="5" stroke="currentColor" strokeWidth="1.5" />
        <path d="M10 10L14 14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
      
      <input
        ref={inputRef}
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Search agents... (⌘K)"
        className="
          w-full pl-10 pr-20 py-2.5 rounded-xl
          bg-bg-card border border-border
          text-sm text-text-primary placeholder:text-text-muted
          focus:outline-none focus:ring-2 focus:ring-emerald/30 focus:border-emerald/50
          transition-all
        "
      />
      
      <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-2">
        {value && (
          <button
            onClick={() => onChange('')}
            className="text-text-muted hover:text-text-primary transition-colors"
          >
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <path d="M4 4L10 10M10 4L4 10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          </button>
        )}
        <span className="text-[10px] text-text-muted tabular-nums">
          {resultCount.toLocaleString()} results
        </span>
      </div>
    </div>
  );
}

function CategoryChips({
  categories,
  selected,
  onSelect,
}: {
  categories: CategoryInfo[];
  selected: string;
  onSelect: (category: string) => void;
}) {
  return (
    <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-none">
      <button
        onClick={() => onSelect('all')}
        className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all ${
          selected === 'all'
            ? 'bg-emerald text-black shadow-sm'
            : 'bg-bg-elevated text-text-muted hover:text-text-secondary'
        }`}
      >
        🌐 All
      </button>
      {categories.map(cat => (
        <button
          key={cat.slug}
          onClick={() => onSelect(cat.slug)}
          className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all flex items-center gap-1 ${
            selected === cat.slug
              ? 'text-white shadow-sm'
              : 'bg-bg-elevated text-text-muted hover:text-text-secondary'
          }`}
          style={selected === cat.slug ? { backgroundColor: cat.color } : {}}
        >
          <span>{cat.emoji}</span>
          <span>{cat.name}</span>
          <span className="text-[10px] opacity-60">({cat.count})</span>
        </button>
      ))}
    </div>
  );
}

function TagSelector({
  tags,
  selected,
  onToggle,
}: {
  tags: TagInfo[];
  selected: string[];
  onToggle: (tag: string) => void;
}) {
  const [showAll, setShowAll] = useState(false);
  const displayTags = showAll ? tags : tags.slice(0, 12);

  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <h4 className="text-xs font-medium text-text-secondary">Tags</h4>
        {selected.length > 0 && (
          <span className="text-[10px] text-emerald">{selected.length} selected</span>
        )}
      </div>
      <div className="flex flex-wrap gap-1">
        {displayTags.map(tag => (
          <button
            key={tag.slug}
            onClick={() => onToggle(tag.slug)}
            className={`px-2 py-0.5 rounded-md text-[11px] font-medium transition-all border ${
              selected.includes(tag.slug)
                ? 'bg-emerald/10 text-emerald border-emerald/30'
                : 'bg-bg-elevated text-text-muted border-transparent hover:border-border'
            }`}
          >
            {tag.name}
            <span className="ml-1 text-[9px] opacity-50">({tag.count})</span>
          </button>
        ))}
      </div>
      {tags.length > 12 && (
        <button
          onClick={() => setShowAll(!showAll)}
          className="mt-1.5 text-[10px] text-text-muted hover:text-emerald transition-colors"
        >
          {showAll ? 'Show less ↑' : `Show all ${tags.length} tags ↓`}
        </button>
      )}
    </div>
  );
}

function SortSelector({
  value,
  onChange,
}: {
  value: SortOption;
  onChange: (sort: SortOption) => void;
}) {
  return (
    <div className="flex gap-1">
      {SORT_OPTIONS.map(opt => (
        <button
          key={opt.value}
          onClick={() => onChange(opt.value)}
          title={opt.label}
          className={`px-2 py-1.5 rounded-lg text-xs transition-all ${
            value === opt.value
              ? 'bg-bg-card text-text-primary shadow-sm border border-border'
              : 'text-text-muted hover:text-text-secondary'
          }`}
        >
          <span className="mr-0.5">{opt.icon}</span>
          <span className="hidden sm:inline">{opt.label}</span>
        </button>
      ))}
    </div>
  );
}

function ViewModeToggle({
  value,
  onChange,
}: {
  value: ViewMode;
  onChange: (mode: ViewMode) => void;
}) {
  const modes: { value: ViewMode; icon: string; label: string }[] = [
    { value: 'grid', icon: '⊞', label: 'Grid' },
    { value: 'list', icon: '☰', label: 'List' },
    { value: 'compact', icon: '▤', label: 'Compact' },
  ];

  return (
    <div className="flex gap-0.5 p-0.5 rounded-lg bg-bg-elevated">
      {modes.map(mode => (
        <button
          key={mode.value}
          onClick={() => onChange(mode.value)}
          title={mode.label}
          className={`px-2 py-1 rounded-md text-xs transition-colors ${
            value === mode.value
              ? 'bg-bg-card text-text-primary shadow-sm'
              : 'text-text-muted hover:text-text-secondary'
          }`}
        >
          {mode.icon}
        </button>
      ))}
    </div>
  );
}

function TraitRangeFilter({
  trait,
  min,
  max,
  onChange,
}: {
  trait: typeof TRAIT_INFO[0];
  min: number;
  max: number;
  onChange: (min: number, max: number) => void;
}) {
  const isActive = min > 0 || max < 100;

  return (
    <div className="py-2">
      <div className="flex items-center justify-between mb-1">
        <span className="text-[11px] text-text-secondary">{trait.label}</span>
        {isActive && (
          <span className="text-[10px] font-mono" style={{ color: trait.color }}>
            {min}–{max}
          </span>
        )}
      </div>
      <div className="flex items-center gap-2">
        <span className="text-[9px] text-text-muted w-6">{trait.lowLabel.slice(0, 4)}</span>
        <div className="flex-1 flex gap-1">
          <input
            type="range"
            min={0}
            max={100}
            value={min}
            onChange={(e) => onChange(Math.min(Number(e.target.value), max), max)}
            className="flex-1 h-1 rounded-full appearance-none bg-bg-elevated cursor-pointer
              [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:h-3
              [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:cursor-pointer"
            style={{ accentColor: trait.color }}
          />
          <input
            type="range"
            min={0}
            max={100}
            value={max}
            onChange={(e) => onChange(min, Math.max(Number(e.target.value), min))}
            className="flex-1 h-1 rounded-full appearance-none bg-bg-elevated cursor-pointer
              [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:h-3
              [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:cursor-pointer"
            style={{ accentColor: trait.color }}
          />
        </div>
        <span className="text-[9px] text-text-muted w-6 text-right">{trait.highLabel.slice(0, 4)}</span>
      </div>
    </div>
  );
}

function ActiveFilters({
  filters,
  onRemove,
  onClearAll,
}: {
  filters: { label: string; key: string }[];
  onRemove: (key: string) => void;
  onClearAll: () => void;
}) {
  if (filters.length === 0) return null;

  return (
    <div className="flex items-center gap-1.5 flex-wrap">
      <span className="text-[10px] text-text-muted">Active:</span>
      {filters.map(f => (
        <button
          key={f.key}
          onClick={() => onRemove(f.key)}
          className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald/10 text-emerald text-[10px] font-medium hover:bg-emerald/20 transition-colors"
        >
          {f.label}
          <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
            <path d="M3 3L7 7M7 3L3 7" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
          </svg>
        </button>
      ))}
      <button
        onClick={onClearAll}
        className="text-[10px] text-text-muted hover:text-text-secondary transition-colors ml-1"
      >
        Clear all
      </button>
    </div>
  );
}

// ============================================================================
// Advanced Filters Panel
// ============================================================================

function AdvancedFiltersPanel({
  filters,
  onFiltersChange,
}: {
  filters: FilterState;
  onFiltersChange: (filters: FilterState) => void;
}) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
          isOpen ? 'bg-emerald/10 text-emerald' : 'bg-bg-elevated text-text-muted hover:text-text-secondary'
        }`}
      >
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
          <path d="M1 3h12M3 7h8M5 11h4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
        Advanced
        {isOpen ? ' ↑' : ' ↓'}
      </button>

      {isOpen && (
        <div className="mt-3 p-4 rounded-xl border border-border bg-bg-card space-y-4">
          {/* Minimum stars */}
          <div>
            <h4 className="text-xs font-medium text-text-secondary mb-2">Minimum Stars</h4>
            <div className="flex gap-1">
              {[0, 10, 50, 100, 500].map(val => (
                <button
                  key={val}
                  onClick={() => onFiltersChange({ ...filters, minStars: val })}
                  className={`px-2.5 py-1 rounded-md text-xs transition-colors ${
                    filters.minStars === val
                      ? 'bg-emerald/10 text-emerald border border-emerald/30'
                      : 'bg-bg-elevated text-text-muted border border-transparent'
                  }`}
                >
                  {val === 0 ? 'Any' : `≥ ${val}`}
                </button>
              ))}
            </div>
          </div>

          {/* Featured only */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => onFiltersChange({ ...filters, featured: !filters.featured })}
              className={`w-9 h-5 rounded-full transition-colors relative ${
                filters.featured ? 'bg-emerald' : 'bg-bg-elevated'
              }`}
            >
              <div className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-all ${
                filters.featured ? 'left-4.5' : 'left-0.5'
              }`} style={{ left: filters.featured ? '18px' : '2px' }} />
            </button>
            <span className="text-xs text-text-secondary">Featured agents only</span>
          </div>

          {/* Required files */}
          <div>
            <h4 className="text-xs font-medium text-text-secondary mb-2">Must have files</h4>
            <div className="flex gap-1.5">
              {FILE_OPTIONS.map(file => (
                <button
                  key={file.value}
                  onClick={() => {
                    const hasFile = filters.hasFiles.includes(file.value);
                    onFiltersChange({
                      ...filters,
                      hasFiles: hasFile
                        ? filters.hasFiles.filter(f => f !== file.value)
                        : [...filters.hasFiles, file.value],
                    });
                  }}
                  className={`flex items-center gap-1 px-2.5 py-1 rounded-md text-xs transition-colors border ${
                    filters.hasFiles.includes(file.value)
                      ? 'bg-emerald/10 text-emerald border-emerald/30'
                      : 'bg-bg-elevated text-text-muted border-transparent'
                  }`}
                >
                  <span>{file.icon}</span>
                  <span className="font-mono text-[10px]">{file.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Personality trait ranges */}
          <div>
            <h4 className="text-xs font-medium text-text-secondary mb-1">Personality Range</h4>
            {TRAIT_INFO.map(trait => {
              const existing = filters.traitFilters.find(f => f.trait === trait.key);
              return (
                <TraitRangeFilter
                  key={trait.key}
                  trait={trait}
                  min={existing?.min ?? 0}
                  max={existing?.max ?? 100}
                  onChange={(min, max) => {
                    const updated = filters.traitFilters.filter(f => f.trait !== trait.key);
                    if (min > 0 || max < 100) {
                      updated.push({ trait: trait.key, min, max });
                    }
                    onFiltersChange({ ...filters, traitFilters: updated });
                  }}
                />
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// Main Component
// ============================================================================

export default function ExploreFilters({
  filters,
  onFiltersChange,
  categories,
  tags,
  totalResults,
  className = '',
}: ExploreFiltersProps) {
  const updateFilter = useCallback(<K extends keyof FilterState>(key: K, value: FilterState[K]) => {
    onFiltersChange({ ...filters, [key]: value });
  }, [filters, onFiltersChange]);

  const handleTagToggle = useCallback((tag: string) => {
    const current = filters.tags;
    const updated = current.includes(tag)
      ? current.filter(t => t !== tag)
      : [...current, tag];
    updateFilter('tags', updated);
  }, [filters.tags, updateFilter]);

  // Compute active filter badges
  const activeFilterBadges = useMemo(() => {
    const badges: { label: string; key: string }[] = [];
    if (filters.category !== 'all') {
      const cat = categories.find(c => c.slug === filters.category);
      badges.push({ label: `${cat?.emoji || ''} ${cat?.name || filters.category}`, key: 'category' });
    }
    for (const tag of filters.tags) {
      badges.push({ label: `#${tag}`, key: `tag:${tag}` });
    }
    if (filters.minStars > 0) {
      badges.push({ label: `≥ ${filters.minStars} ⭐`, key: 'minStars' });
    }
    if (filters.featured) {
      badges.push({ label: '⭐ Featured', key: 'featured' });
    }
    for (const f of filters.hasFiles) {
      badges.push({ label: f, key: `file:${f}` });
    }
    for (const tf of filters.traitFilters) {
      const trait = TRAIT_INFO.find(t => t.key === tf.trait);
      badges.push({ label: `${trait?.label || tf.trait}: ${tf.min}-${tf.max}`, key: `trait:${tf.trait}` });
    }
    return badges;
  }, [filters, categories]);

  const handleRemoveFilter = useCallback((key: string) => {
    if (key === 'category') updateFilter('category', 'all');
    else if (key.startsWith('tag:')) handleTagToggle(key.slice(4));
    else if (key === 'minStars') updateFilter('minStars', 0);
    else if (key === 'featured') updateFilter('featured', false);
    else if (key.startsWith('file:')) {
      updateFilter('hasFiles', filters.hasFiles.filter(f => f !== key.slice(5)));
    }
    else if (key.startsWith('trait:')) {
      updateFilter('traitFilters', filters.traitFilters.filter(f => f.trait !== key.slice(6)));
    }
  }, [updateFilter, handleTagToggle, filters]);

  const clearAllFilters = useCallback(() => {
    onFiltersChange({
      ...filters,
      search: '',
      category: 'all',
      tags: [],
      minStars: 0,
      featured: false,
      hasFiles: [],
      traitFilters: [],
    });
  }, [filters, onFiltersChange]);

  return (
    <div className={`space-y-4 ${className}`}>
      {/* Search */}
      <SearchInput
        value={filters.search}
        onChange={(v) => updateFilter('search', v)}
        resultCount={totalResults}
      />

      {/* Category chips */}
      <CategoryChips
        categories={categories}
        selected={filters.category}
        onSelect={(cat) => updateFilter('category', cat)}
      />

      {/* Sort and view controls */}
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <SortSelector value={filters.sort} onChange={(s) => updateFilter('sort', s)} />
        <div className="flex items-center gap-2">
          <AdvancedFiltersPanel filters={filters} onFiltersChange={onFiltersChange} />
          <ViewModeToggle value={filters.viewMode} onChange={(m) => updateFilter('viewMode', m)} />
        </div>
      </div>

      {/* Tags */}
      <TagSelector
        tags={tags}
        selected={filters.tags}
        onToggle={handleTagToggle}
      />

      {/* Active filters */}
      <ActiveFilters
        filters={activeFilterBadges}
        onRemove={handleRemoveFilter}
        onClearAll={clearAllFilters}
      />
    </div>
  );
}
