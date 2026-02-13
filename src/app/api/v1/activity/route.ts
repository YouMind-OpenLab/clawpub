import { NextRequest } from 'next/server';
import { getRecentActivity } from '@/lib/db';

export async function GET(req: NextRequest) {
  const limit = Math.min(50, Number(new URL(req.url).searchParams.get('limit')) || 20);
  const activity = await getRecentActivity(limit);
  return Response.json({ activity });
}
