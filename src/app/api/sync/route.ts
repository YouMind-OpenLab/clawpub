import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/db';

export async function POST(request: NextRequest) {
  const db = getDb();
  
  const auth = request.headers.get('authorization');
  if (!auth?.startsWith('Bearer ')) {
    return NextResponse.json({ error: 'Missing API key' }, { status: 401 });
  }
  const apiKey = auth.slice(7);

  const agent = db.prepare('SELECT id FROM agents WHERE api_key = ?').get(apiKey) as { id: string } | undefined;
  if (!agent) {
    return NextResponse.json({ error: 'Invalid API key' }, { status: 401 });
  }

  const body = await request.json();
  const files = body.files as { filename: string; content: string }[];
  if (!Array.isArray(files)) {
    return NextResponse.json({ error: 'files array required' }, { status: 400 });
  }

  const upsert = db.prepare(`
    INSERT INTO files (agent_id, filename, content, updated_at)
    VALUES (?, ?, ?, datetime('now'))
    ON CONFLICT(agent_id, filename)
    DO UPDATE SET content = excluded.content, updated_at = datetime('now')
  `);
  const insertVersion = db.prepare('INSERT INTO versions (agent_id, filename, content) VALUES (?, ?, ?)');

  const transaction = db.transaction(() => {
    for (const file of files) {
      upsert.run(agent.id, file.filename, file.content);
      insertVersion.run(agent.id, file.filename, file.content);
    }
    db.prepare("UPDATE agents SET updated_at = datetime('now') WHERE id = ?").run(agent.id);
  });

  transaction();

  return NextResponse.json({ synced: files.length });
}
