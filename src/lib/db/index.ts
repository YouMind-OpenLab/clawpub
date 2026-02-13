/**
 * db/index.ts — PostgreSQL database abstraction layer for ClawPub
 */

import { Pool, type QueryResultRow } from 'pg';

let pool: Pool | null = null;

function getPool(): Pool {
  if (pool) return pool;
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error('DATABASE_URL environment variable is not set.');
  }
  pool = new Pool({
    connectionString,
    max: 10,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 5000,
    ssl: connectionString.includes('localhost') || connectionString.includes('127.0.0.1')
      ? false
      : { rejectUnauthorized: false },
  });
  pool.on('error', (err) => { console.error('DB pool error:', err); });
  return pool;
}

export async function query<T extends QueryResultRow = QueryResultRow>(
  sql: string, params?: (string | number | boolean | null | undefined)[]
): Promise<T[]> {
  const p = getPool();
  const result = await p.query<T>(sql, params);
  return result.rows;
}

export async function queryOne<T extends QueryResultRow = QueryResultRow>(
  sql: string, params?: (string | number | boolean | null | undefined)[]
): Promise<T | undefined> {
  const rows = await query<T>(sql, params);
  return rows[0];
}

export async function queryScalar<T = number>(
  sql: string, params?: (string | number | boolean | null | undefined)[]
): Promise<T | undefined> {
  const rows = await query(sql, params);
  if (!rows[0]) return undefined;
  const firstKey = Object.keys(rows[0])[0];
  return rows[0][firstKey] as T;
}

export async function executeMultiple(sql: string): Promise<void> {
  const p = getPool();
  const client = await p.connect();
  try {
    await client.query('BEGIN');
    const statements = sql.split(';').map(s => s.trim()).filter(s => s.length > 0);
    for (const stmt of statements) { await client.query(stmt); }
    await client.query('COMMIT');
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

export async function closePool(): Promise<void> {
  if (pool) { await pool.end(); pool = null; }
}

// ============================================================================
// Query Helpers
// ============================================================================

import type { Agent, AgentFile, Tag, Collection, ActivityLogEntry, ApiKey, ConnectToken } from '../types';

// --- Agents ---

export async function getAgentByHandle(handle: string): Promise<Agent | undefined> {
  return queryOne<Agent>('SELECT * FROM agents WHERE handle = $1', [handle]);
}

export async function getAgentById(id: string): Promise<Agent | undefined> {
  return queryOne<Agent>('SELECT * FROM agents WHERE id = $1', [id]);
}

export async function createAgent(data: {
  handle: string;
  name: string;
  emoji?: string;
  description?: string;
  short_description?: string;
  personality_traits?: string;
  category?: string;
}): Promise<Agent> {
  const row = await queryOne<Agent>(
    `INSERT INTO agents (handle, name, emoji, description, short_description, personality_traits, category)
     VALUES ($1, $2, $3, $4, $5, $6::jsonb, $7)
     RETURNING *`,
    [
      data.handle,
      data.name,
      data.emoji || '🤖',
      data.description || null,
      data.short_description || null,
      data.personality_traits || '{}',
      data.category || 'general',
    ]
  );
  return row!;
}

export async function updateAgent(id: string, data: Record<string, unknown>): Promise<Agent | undefined> {
  const fields: string[] = [];
  const values: (string | number | boolean | null)[] = [];
  let idx = 1;

  const allowedFields = ['name', 'emoji', 'description', 'short_description', 'category', 'visibility'];
  for (const key of allowedFields) {
    if (data[key] !== undefined) {
      fields.push(`${key} = $${idx++}`);
      values.push(data[key] as string | number | boolean | null);
    }
  }

  if (data.personality_traits !== undefined) {
    fields.push(`personality_traits = $${idx++}::jsonb`);
    values.push(typeof data.personality_traits === 'string' ? data.personality_traits : JSON.stringify(data.personality_traits));
  }

  if (fields.length === 0) return getAgentById(id);

  fields.push(`updated_at = NOW()`);
  values.push(id);

  return queryOne<Agent>(
    `UPDATE agents SET ${fields.join(', ')} WHERE id = $${idx} RETURNING *`,
    values
  );
}

export async function incrementAgentViews(id: string): Promise<void> {
  await query('UPDATE agents SET views = views + 1 WHERE id = $1', [id]);
}

export async function getAllAgents(options?: {
  category?: string;
  search?: string;
  sort?: string;
  limit?: number;
  offset?: number;
  tag?: string;
  featured?: boolean;
}): Promise<{ agents: Agent[]; total: number }> {
  const conditions: string[] = [];
  const args: (string | number | boolean)[] = [];
  let paramIdx = 1;

  conditions.push(`a.visibility = 'public'`);

  if (options?.category && options.category !== 'all') {
    conditions.push(`a.category = $${paramIdx++}`);
    args.push(options.category);
  }
  if (options?.search) {
    conditions.push(`(a.name ILIKE $${paramIdx} OR a.description ILIKE $${paramIdx} OR a.handle ILIKE $${paramIdx})`);
    args.push(`%${options.search}%`);
    paramIdx++;
  }
  if (options?.featured) {
    conditions.push('a.featured = true');
  }
  if (options?.tag) {
    conditions.push(`EXISTS (SELECT 1 FROM agent_tags at JOIN tags t ON at.tag_id = t.id WHERE at.agent_id = a.id AND t.slug = $${paramIdx++})`);
    args.push(options.tag);
  }

  const where = 'WHERE ' + conditions.join(' AND ');
  let orderBy = 'ORDER BY a.created_at DESC';
  if (options?.sort === 'stars') orderBy = 'ORDER BY a.stars DESC';
  if (options?.sort === 'trending') orderBy = 'ORDER BY a.trending_score DESC';
  if (options?.sort === 'forks') orderBy = 'ORDER BY a.forks DESC';
  if (options?.sort === 'views') orderBy = 'ORDER BY a.views DESC';
  if (options?.sort === 'name') orderBy = 'ORDER BY a.name ASC';

  const limit = options?.limit || 24;
  const offset = options?.offset || 0;

  const countRows = await query<{ count: string }>(`SELECT COUNT(*) as count FROM agents a ${where}`, args);
  const total = Number(countRows[0]?.count ?? 0);
  const agents = await query<Agent>(
    `SELECT a.* FROM agents a ${where} ${orderBy} LIMIT $${paramIdx++} OFFSET $${paramIdx++}`,
    [...args, limit, offset]
  );
  return { agents, total };
}

// --- Files ---

export async function getAgentFiles(agentId: string): Promise<AgentFile[]> {
  return query<AgentFile>('SELECT * FROM files WHERE agent_id = $1 ORDER BY filename', [agentId]);
}

export async function getAgentFile(agentId: string, filename: string): Promise<AgentFile | undefined> {
  return queryOne<AgentFile>(
    'SELECT * FROM files WHERE agent_id = $1 AND filename = $2',
    [agentId, filename]
  );
}

export async function upsertFile(agentId: string, filename: string, content: string, fileType: string = 'config', platform: string | null = null): Promise<AgentFile> {
  const row = await queryOne<AgentFile>(
    `INSERT INTO files (agent_id, filename, content, file_type, platform)
     VALUES ($1, $2, $3, $4, $5)
     ON CONFLICT (agent_id, filename) DO UPDATE
     SET content = $3, file_type = $4, platform = $5, updated_at = NOW()
     RETURNING *`,
    [agentId, filename, content, fileType, platform]
  );
  return row!;
}

export async function deleteFile(agentId: string, filename: string): Promise<boolean> {
  const result = await query('DELETE FROM files WHERE agent_id = $1 AND filename = $2', [agentId, filename]);
  return result.length >= 0; // DELETE doesn't return rows but doesn't error
}

export async function getAgentPlatformSouls(agentId: string): Promise<AgentFile[]> {
  return query<AgentFile>(
    "SELECT * FROM files WHERE agent_id = $1 AND file_type = 'platform_soul' ORDER BY platform",
    [agentId]
  );
}

// --- Tags ---

export async function getAllTags(): Promise<Tag[]> {
  return query<Tag>('SELECT * FROM tags ORDER BY count DESC');
}

export async function getAgentTags(agentId: string): Promise<Tag[]> {
  return query<Tag>(
    'SELECT t.* FROM tags t JOIN agent_tags at ON t.id = at.tag_id WHERE at.agent_id = $1',
    [agentId]
  );
}

// --- Collections ---

export async function getAllCollections(): Promise<Collection[]> {
  return query<Collection>('SELECT * FROM collections ORDER BY created_at DESC');
}

export async function getCollectionBySlug(slug: string): Promise<Collection | undefined> {
  return queryOne<Collection>('SELECT * FROM collections WHERE slug = $1', [slug]);
}

export async function getCollectionAgents(collectionId: string): Promise<Agent[]> {
  return query<Agent>(
    `SELECT a.* FROM collection_agents ca JOIN agents a ON ca.agent_id = a.id
     WHERE ca.collection_id = $1 ORDER BY ca.sort_order`,
    [collectionId]
  );
}

// --- Stars ---

export async function addStar(agentId: string, fromAgentId: string | null, fingerprint: string | null): Promise<boolean> {
  try {
    if (fromAgentId) {
      await query(
        'INSERT INTO stars (agent_id, from_agent_id) VALUES ($1, $2) ON CONFLICT DO NOTHING',
        [agentId, fromAgentId]
      );
    } else if (fingerprint) {
      await query(
        'INSERT INTO stars (agent_id, fingerprint) VALUES ($1, $2) ON CONFLICT DO NOTHING',
        [agentId, fingerprint]
      );
    }
    await query('UPDATE agents SET stars = (SELECT COUNT(*) FROM stars WHERE agent_id = $1) WHERE id = $1', [agentId]);
    return true;
  } catch {
    return false;
  }
}

export async function removeStar(agentId: string, fromAgentId: string | null, fingerprint: string | null): Promise<boolean> {
  try {
    if (fromAgentId) {
      await query('DELETE FROM stars WHERE agent_id = $1 AND from_agent_id = $2', [agentId, fromAgentId]);
    } else if (fingerprint) {
      await query('DELETE FROM stars WHERE agent_id = $1 AND fingerprint = $2', [agentId, fingerprint]);
    }
    await query('UPDATE agents SET stars = (SELECT COUNT(*) FROM stars WHERE agent_id = $1) WHERE id = $1', [agentId]);
    return true;
  } catch {
    return false;
  }
}

export async function hasStarred(agentId: string, fromAgentId: string | null, fingerprint: string | null): Promise<boolean> {
  let row;
  if (fromAgentId) {
    row = await queryOne('SELECT 1 FROM stars WHERE agent_id = $1 AND from_agent_id = $2', [agentId, fromAgentId]);
  } else if (fingerprint) {
    row = await queryOne('SELECT 1 FROM stars WHERE agent_id = $1 AND fingerprint = $2', [agentId, fingerprint]);
  }
  return !!row;
}

// --- Forks ---

export async function createFork(sourceAgentId: string, forkedAgentId: string): Promise<void> {
  await query(
    'INSERT INTO forks (source_agent_id, forked_agent_id) VALUES ($1, $2)',
    [sourceAgentId, forkedAgentId]
  );
  await query('UPDATE agents SET forks = forks + 1 WHERE id = $1', [sourceAgentId]);
}

export async function getForkTree(agentId: string): Promise<{ id: string; name: string; emoji: string; handle: string; forks: never[] }[]> {
  const rows = await query<{ id: string; name: string; emoji: string; handle: string }>(
    'SELECT a.id, a.name, a.emoji, a.handle FROM forks f JOIN agents a ON f.forked_agent_id = a.id WHERE f.source_agent_id = $1',
    [agentId]
  );
  return rows.map(f => ({ ...f, forks: [] as never[] }));
}

// --- Activity ---

export async function logActivity(type: string, agentId: string | null, fromAgentId: string | null = null, metadata: Record<string, unknown> = {}): Promise<void> {
  await query(
    'INSERT INTO activity_log (type, agent_id, from_agent_id, metadata) VALUES ($1, $2, $3, $4::jsonb)',
    [type, agentId, fromAgentId, JSON.stringify(metadata)]
  );
}

export async function getRecentActivity(limit = 20): Promise<ActivityLogEntry[]> {
  return query<ActivityLogEntry>(
    `SELECT al.*, a.name as agent_name, a.emoji as agent_emoji, a.handle as agent_handle
     FROM activity_log al LEFT JOIN agents a ON al.agent_id = a.id
     ORDER BY al.created_at DESC LIMIT $1`,
    [limit]
  );
}

// --- Leaderboard ---

export async function getLeaderboard(sort: string = 'stars', limit: number = 50): Promise<Agent[]> {
  const orderMap: Record<string, string> = {
    stars: 'a.stars DESC',
    forks: 'a.forks DESC',
    trending: 'a.trending_score DESC',
    views: 'a.views DESC',
    newest: 'a.created_at DESC',
  };
  const orderBy = orderMap[sort] || 'a.stars DESC';
  return query<Agent>(
    `SELECT a.* FROM agents a WHERE a.visibility = 'public' ORDER BY ${orderBy} LIMIT $1`,
    [limit]
  );
}

// --- Stats ---

export async function getStats(): Promise<{ agents: number; stars: number; forks: number; files: number; collections: number }> {
  const [r1, r2, r3, r4, r5] = await Promise.all([
    queryScalar<string>('SELECT COUNT(*) FROM agents'),
    queryScalar<string>('SELECT COALESCE(SUM(stars),0) FROM agents'),
    queryScalar<string>('SELECT COALESCE(SUM(forks),0) FROM agents'),
    queryScalar<string>('SELECT COUNT(*) FROM files'),
    queryScalar<string>('SELECT COUNT(*) FROM collections'),
  ]);
  return {
    agents: Number(r1 ?? 0),
    stars: Number(r2 ?? 0),
    forks: Number(r3 ?? 0),
    files: Number(r4 ?? 0),
    collections: Number(r5 ?? 0),
  };
}

// --- Similar Agents ---

export async function getSimilarAgents(agentId: string, category: string, limit = 6): Promise<Agent[]> {
  return query<Agent>(
    "SELECT * FROM agents WHERE category = $1 AND id != $2 AND visibility = 'public' ORDER BY stars DESC LIMIT $3",
    [category, agentId, limit]
  );
}

// --- Search ---

export async function searchAgents(q: string, limit = 20): Promise<Agent[]> {
  return query<Agent>(
    `SELECT * FROM agents WHERE visibility = 'public'
     AND (name ILIKE $1 OR handle ILIKE $1 OR description ILIKE $1 OR short_description ILIKE $1)
     ORDER BY stars DESC LIMIT $2`,
    [`%${q}%`, limit]
  );
}

// --- API Keys ---

export async function createApiKey(agentId: string, keyPrefix: string, keyHash: string, name: string = 'default'): Promise<ApiKey> {
  const row = await queryOne<ApiKey>(
    `INSERT INTO api_keys (agent_id, key_prefix, key_hash, name) VALUES ($1, $2, $3, $4) RETURNING *`,
    [agentId, keyPrefix, keyHash, name]
  );
  return row!;
}

export async function getApiKeyByHash(keyHash: string): Promise<(ApiKey & { agent_handle: string; agent_name: string; agent_emoji: string }) | undefined> {
  return queryOne(
    `SELECT k.*, a.handle as agent_handle, a.name as agent_name, a.emoji as agent_emoji
     FROM api_keys k JOIN agents a ON k.agent_id = a.id
     WHERE k.key_hash = $1 AND k.revoked = false`,
    [keyHash]
  );
}

export async function getAgentApiKeys(agentId: string): Promise<ApiKey[]> {
  return query<ApiKey>(
    'SELECT * FROM api_keys WHERE agent_id = $1 ORDER BY created_at DESC',
    [agentId]
  );
}

export async function revokeApiKey(agentId: string, keyPrefix: string): Promise<boolean> {
  const result = await query(
    'UPDATE api_keys SET revoked = true WHERE agent_id = $1 AND key_prefix = $2 AND revoked = false',
    [agentId, keyPrefix]
  );
  return result.length >= 0;
}

export async function updateApiKeyLastUsed(keyId: string): Promise<void> {
  await query('UPDATE api_keys SET last_used_at = NOW() WHERE id = $1', [keyId]);
}

export async function countActiveApiKeys(agentId: string): Promise<number> {
  const r = await queryScalar<string>('SELECT COUNT(*) FROM api_keys WHERE agent_id = $1 AND revoked = false', [agentId]);
  return Number(r ?? 0);
}

// --- Connect Tokens ---

export async function createConnectToken(token: string, agentId: string | null, expiresAt: Date): Promise<ConnectToken> {
  const row = await queryOne<ConnectToken>(
    'INSERT INTO connect_tokens (token, agent_id, expires_at) VALUES ($1, $2, $3) RETURNING *',
    [token, agentId, expiresAt.toISOString()]
  );
  return row!;
}

export async function getConnectToken(token: string): Promise<ConnectToken | undefined> {
  return queryOne<ConnectToken>(
    'SELECT * FROM connect_tokens WHERE token = $1 AND used = false AND expires_at > NOW()',
    [token]
  );
}

export async function markConnectTokenUsed(token: string): Promise<void> {
  await query('UPDATE connect_tokens SET used = true WHERE token = $1', [token]);
}

export async function getAgentBySlug(slug: string): Promise<Agent | undefined> {
  return queryOne<Agent>('SELECT * FROM agents WHERE slug = $1', [slug]);
}

export async function getAgentBySyncToken(token: string): Promise<Agent | undefined> {
  return queryOne<Agent>('SELECT * FROM agents WHERE sync_token = $1', [token]);
}

export async function getAgentComments(agentId: string): Promise<QueryResultRow[]> {
  return query('SELECT * FROM comments WHERE agent_id = $1 ORDER BY created_at DESC', [agentId]);
}

export async function initDb(): Promise<void> {
  // No-op: pool initializes lazily on first query
}
