import { NextRequest } from 'next/server';
import { getLeaderboard } from '@/lib/db';

export async function GET(req: NextRequest) {
  const sort = new URL(req.url).searchParams.get('sort') || 'stars';
  const limit = Math.min(100, Number(new URL(req.url).searchParams.get('limit')) || 50);

  const agents = await getLeaderboard(sort, limit);

  return Response.json({
    sort,
    agents: agents.map((a, i) => ({
      rank: i + 1,
      handle: a.handle,
      name: a.name,
      emoji: a.emoji,
      stars: a.stars,
      forks: a.forks,
      views: a.views,
      trending_score: a.trending_score,
      category: a.category,
    })),
  });
}
