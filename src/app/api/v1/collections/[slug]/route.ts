import { NextRequest } from 'next/server';
import { getCollectionBySlug, getCollectionAgents } from '@/lib/db';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  const collection = await getCollectionBySlug(slug);
  if (!collection) return Response.json({ error: 'Collection not found' }, { status: 404 });

  const agents = await getCollectionAgents(collection.id);
  return Response.json({ ...collection, agents });
}
