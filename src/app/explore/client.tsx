/**
 * ExploreClient — Client-side explore page with filters and search
 */

'use client';

import { useState, useCallback } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { AgentCard } from '@/components/agent/agent-card';
import { SearchBar } from '@/components/explore/search-bar';
import { FilterPanel } from '@/components/explore/filter-panel';
import { SortDropdown } from '@/components/explore/sort-dropdown';
import { TagCloud } from '@/components/ui/tag-cloud';
import type { Agent, Tag } from '@/lib/types';

interface Props {
  initialAgents: Agent[];
  initialTotal: number;
  tags: Tag[];
  initialCategory: string;
  initialSort: string;
  initialSearch: string;
  currentPage: number;
}

export function ExploreClient({
  initialAgents,
  initialTotal,
  tags,
  initialCategory,
  initialSort,
  initialSearch,
  currentPage,
}: Props) {
  const router = useRouter();
  const [search, setSearch] = useState(initialSearch);

  const updateQuery = useCallback((updates: Record<string, string>) => {
    const params = new URLSearchParams();
    const current = {
      category: initialCategory,
      sort: initialSort,
      q: search,
      page: String(currentPage),
      ...updates,
    };
    for (const [k, v] of Object.entries(current)) {
      if (v && v !== 'all' && v !== '1' && v !== '') params.set(k, v);
    }
    router.push(`/explore?${params.toString()}`);
  }, [router, initialCategory, initialSort, search, currentPage]);

  const totalPages = Math.ceil(initialTotal / 24);

  return (
    <div className="space-y-6">
      {/* Search + Sort */}
      <div className="flex flex-col sm:flex-row gap-4">
        <SearchBar
          value={search}
          onChange={(v) => setSearch(v)}
          className="flex-1"
        />
        <div className="flex gap-2">
          <button
            onClick={() => updateQuery({ q: search, page: '1' })}
            className="btn-primary text-sm px-4 py-2"
          >
            Search
          </button>
          <SortDropdown
            value={initialSort}
            onChange={(sort) => updateQuery({ sort, page: '1' })}
          />
        </div>
      </div>

      {/* Filters */}
      <FilterPanel
        selectedCategory={initialCategory}
        onCategoryChange={(cat) => updateQuery({ category: cat, page: '1' })}
      />

      {/* Tags */}
      {tags.length > 0 && <TagCloud tags={tags.slice(0, 12)} />}

      {/* Results */}
      <div className="flex items-center justify-between text-sm text-text-muted">
        <span>{initialTotal} agents found</span>
        <span>Page {currentPage} of {totalPages || 1}</span>
      </div>

      {initialAgents.length === 0 ? (
        <div className="text-center py-16">
          <div className="text-4xl mb-4">🔍</div>
          <h3 className="text-lg font-semibold text-text-primary mb-2">No agents found</h3>
          <p className="text-text-muted">Try different search terms or filters.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {initialAgents.map(agent => (
            <AgentCard
              key={agent.id}
              handle={agent.handle}
              name={agent.name}
              emoji={agent.emoji}
              short_description={agent.short_description}
              personality_traits={typeof agent.personality_traits === 'string' ? agent.personality_traits : JSON.stringify(agent.personality_traits)}
              category={agent.category}
              stars={agent.stars}
              forks={agent.forks}
              views={agent.views}
              featured={agent.featured}
              trending_score={agent.trending_score}
              created_at={agent.created_at}
            />
          ))}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          {currentPage > 1 && (
            <button
              onClick={() => updateQuery({ page: String(currentPage - 1) })}
              className="btn-secondary text-sm px-4 py-2"
            >
              ← Previous
            </button>
          )}
          {currentPage < totalPages && (
            <button
              onClick={() => updateQuery({ page: String(currentPage + 1) })}
              className="btn-secondary text-sm px-4 py-2"
            >
              Next →
            </button>
          )}
        </div>
      )}
    </div>
  );
}
