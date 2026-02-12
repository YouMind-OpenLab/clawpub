import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { generateId, generateApiKey, generateSlug } from '@/lib/utils';

export async function GET(request: NextRequest) {
  const db = getDb();
  const { searchParams } = new URL(request.url);
  const sort = searchParams.get('sort') || 'stars';
  const tag = searchParams.get('tag');
  const q = searchParams.get('q');

  let query = 'SELECT a.*, (SELECT COUNT(*) FROM files WHERE agent_id = a.id) as file_count FROM agents a WHERE 1=1';
  const params: string[] = [];

  if (tag) {
    query += ` AND a.tags LIKE ?`;
    params.push(`%"${tag}"%`);
  }
  if (q) {
    query += ` AND (a.name LIKE ? OR a.description LIKE ?)`;
    params.push(`%${q}%`, `%${q}%`);
  }

  const orderMap: Record<string, string> = {
    stars: 'a.stars DESC',
    newest: 'a.created_at DESC',
    updated: 'a.updated_at DESC',
  };
  query += ` ORDER BY ${orderMap[sort] || 'a.stars DESC'}`;

  const agents = db.prepare(query).all(...params);
  return NextResponse.json(agents);
}

export async function POST(request: NextRequest) {
  const db = getDb();
  const body = await request.json();
  const { name, emoji, description, tags } = body;

  if (!name) return NextResponse.json({ error: 'Name required' }, { status: 400 });

  const id = generateId();
  const apiKey = generateApiKey();
  let slug = generateSlug(name);

  // Check slug uniqueness
  const existing = db.prepare('SELECT id FROM agents WHERE slug = ?').get(slug);
  if (existing) slug = `${slug}-${generateId().slice(0, 6)}`;

  db.prepare(
    'INSERT INTO agents (id, name, slug, emoji, description, api_key, tags) VALUES (?, ?, ?, ?, ?, ?, ?)'
  ).run(id, name, slug, emoji || null, description || null, apiKey, tags ? JSON.stringify(tags) : null);

  return NextResponse.json({ id, apiKey, slug }, { status: 201 });
}
