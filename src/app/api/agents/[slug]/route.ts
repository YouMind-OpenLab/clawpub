import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/db';

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  const db = getDb();

  const agent = db.prepare('SELECT * FROM agents WHERE slug = ?').get(slug) as Record<string, unknown> | undefined;
  if (!agent) return NextResponse.json({ error: 'Not found' }, { status: 404 });

  // Increment views
  db.prepare('UPDATE agents SET views = views + 1 WHERE slug = ?').run(slug);

  const files = db.prepare('SELECT filename, content, updated_at FROM files WHERE agent_id = ? ORDER BY filename').all(agent.id as string);
  const versions = db.prepare('SELECT filename, created_at FROM versions WHERE agent_id = ? ORDER BY created_at DESC LIMIT 20').all(agent.id as string);

  let forkedFromAgent = null;
  if (agent.forked_from) {
    forkedFromAgent = db.prepare('SELECT name, slug, emoji FROM agents WHERE id = ?').get(agent.forked_from as string);
  }

  return NextResponse.json({ ...agent, files, versions, forkedFromAgent });
}
