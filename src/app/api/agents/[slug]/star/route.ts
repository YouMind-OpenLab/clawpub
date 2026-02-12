import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { hashIp } from '@/lib/utils';

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  const db = getDb();

  const agent = db.prepare('SELECT id, stars FROM agents WHERE slug = ?').get(slug) as { id: string; stars: number } | undefined;
  if (!agent) return NextResponse.json({ error: 'Not found' }, { status: 404 });

  const ip = request.headers.get('x-forwarded-for') || request.headers.get('x-real-ip') || '127.0.0.1';
  const fingerprint = hashIp(ip);

  const existing = db.prepare('SELECT 1 FROM stars WHERE agent_id = ? AND fingerprint = ?').get(agent.id, fingerprint);
  
  if (existing) {
    // Unstar
    db.prepare('DELETE FROM stars WHERE agent_id = ? AND fingerprint = ?').run(agent.id, fingerprint);
    db.prepare('UPDATE agents SET stars = MAX(0, stars - 1) WHERE id = ?').run(agent.id);
    const updated = db.prepare('SELECT stars FROM agents WHERE id = ?').get(agent.id) as { stars: number };
    return NextResponse.json({ starred: false, stars: updated.stars });
  } else {
    // Star
    db.prepare('INSERT INTO stars (agent_id, fingerprint) VALUES (?, ?)').run(agent.id, fingerprint);
    db.prepare('UPDATE agents SET stars = stars + 1 WHERE id = ?').run(agent.id);
    const updated = db.prepare('SELECT stars FROM agents WHERE id = ?').get(agent.id) as { stars: number };
    return NextResponse.json({ starred: true, stars: updated.stars });
  }
}
