import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { generateId, generateApiKey, generateSlug } from '@/lib/utils';

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  const db = getDb();

  const original = db.prepare('SELECT * FROM agents WHERE slug = ?').get(slug) as Record<string, unknown> | undefined;
  if (!original) return NextResponse.json({ error: 'Not found' }, { status: 404 });

  const body = await request.json();
  const name = body.name || `${original.name} (fork)`;
  const id = generateId();
  const apiKey = generateApiKey();
  let newSlug = generateSlug(name);

  const existing = db.prepare('SELECT id FROM agents WHERE slug = ?').get(newSlug);
  if (existing) newSlug = `${newSlug}-${generateId().slice(0, 6)}`;

  db.prepare(
    'INSERT INTO agents (id, name, slug, emoji, description, api_key, tags, forked_from) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
  ).run(id, name, newSlug, original.emoji, original.description, apiKey, original.tags, original.id);

  // Copy files
  const files = db.prepare('SELECT filename, content FROM files WHERE agent_id = ?').all(original.id as string) as { filename: string; content: string }[];
  
  // Apply edits if provided
  const edits = body.files as Record<string, string> | undefined;
  const insertFile = db.prepare('INSERT INTO files (agent_id, filename, content) VALUES (?, ?, ?)');
  for (const file of files) {
    const content = edits?.[file.filename] ?? file.content;
    insertFile.run(id, file.filename, content);
  }

  // Increment fork count
  db.prepare('UPDATE agents SET forks = forks + 1 WHERE id = ?').run(original.id);

  return NextResponse.json({ id, apiKey, slug: newSlug }, { status: 201 });
}
