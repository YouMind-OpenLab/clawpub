/**
 * GET /api/v1/agents — List agents (paginated, filterable)
 */

import { NextRequest } from 'next/server';
import { getAllAgents } from '@/lib/db';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const category = searchParams.get('category') || undefined;
  const search = searchParams.get('search') || searchParams.get('q') || undefined;
  const sort = searchParams.get('sort') || 'stars';
  const tag = searchParams.get('tag') || undefined;
  const featured = searchParams.get('featured') === 'true';
  const page = Math.max(1, Number(searchParams.get('page')) || 1);
  const limit = Math.min(100, Math.max(1, Number(searchParams.get('limit')) || 24));
  const offset = (page - 1) * limit;

  const { agents, total } = await getAllAgents({ category, search, sort, tag, featured, limit, offset });

  return Response.json({
    agents: agents.map(a => ({
      id: a.id,
      handle: a.handle,
      name: a.name,
      emoji: a.emoji,
      short_description: a.short_description,
      category: a.category,
      stars: a.stars,
      forks: a.forks,
      views: a.views,
      featured: a.featured,
      trending_score: a.trending_score,
      personality_traits: a.personality_traits,
      created_at: a.created_at,
    })),
    total,
    page,
    pageSize: limit,
    totalPages: Math.ceil(total / limit),
  });
}
