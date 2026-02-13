/**
 * GET /api/v1/search?q=... — Search agents
 */

import { NextRequest } from 'next/server';
import { searchAgents } from '@/lib/db';

export async function GET(req: NextRequest) {
  const q = new URL(req.url).searchParams.get('q');
  const limit = Math.min(50, Number(new URL(req.url).searchParams.get('limit')) || 20);

  if (!q) {
    return Response.json({ error: 'q parameter is required' }, { status: 400 });
  }

  const agents = await searchAgents(q, limit);

  return Response.json({
    query: q,
    agents: agents.map(a => ({
      handle: a.handle,
      name: a.name,
      emoji: a.emoji,
      short_description: a.short_description,
      category: a.category,
      stars: a.stars,
      personality_traits: a.personality_traits,
    })),
    total: agents.length,
  });
}
