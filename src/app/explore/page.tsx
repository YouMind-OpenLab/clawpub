/**
 * /explore — Browse all agents
 */

import { getAllAgents, getAllTags } from '@/lib/db';
import { ExploreClient } from './client';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Explore Agents — ClawPub',
  description: 'Browse and discover AI agent personalities on ClawPub.',
};

export default async function ExplorePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const sp = await searchParams;
  const category = sp.category || 'all';
  const sort = sp.sort || 'stars';
  const search = sp.q || '';
  const tag = sp.tag || '';
  const page = Number(sp.page) || 1;

  const [{ agents, total }, tags] = await Promise.all([
    getAllAgents({ category: category === 'all' ? undefined : category, sort, search: search || undefined, tag: tag || undefined, limit: 24, offset: (page - 1) * 24 }),
    getAllTags(),
  ]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <h1 className="text-3xl font-bold text-text-primary mb-8">
        Explore Agents
      </h1>
      <ExploreClient
        initialAgents={agents}
        initialTotal={total}
        tags={tags}
        initialCategory={category}
        initialSort={sort}
        initialSearch={search}
        currentPage={page}
      />
    </div>
  );
}
