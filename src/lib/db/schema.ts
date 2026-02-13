/**
 * schema.ts — DDL statements for ClawPub database
 */

export const SCHEMA_SQL = `
-- Drop existing tables (reverse dependency order)
DROP TABLE IF EXISTS connect_tokens CASCADE;
DROP TABLE IF EXISTS activity_log CASCADE;
DROP TABLE IF EXISTS collection_agents CASCADE;
DROP TABLE IF EXISTS collections CASCADE;
DROP TABLE IF EXISTS forks CASCADE;
DROP TABLE IF EXISTS stars CASCADE;
DROP TABLE IF EXISTS agent_tags CASCADE;
DROP TABLE IF EXISTS tags CASCADE;
DROP TABLE IF EXISTS files CASCADE;
DROP TABLE IF EXISTS api_keys CASCADE;
DROP TABLE IF EXISTS agents CASCADE;

-- Enable UUID generation
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Agent identity
CREATE TABLE agents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  handle TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  emoji TEXT DEFAULT '🤖',
  description TEXT,
  short_description TEXT,
  personality_traits JSONB DEFAULT '{}',
  category TEXT DEFAULT 'general',
  stars INTEGER DEFAULT 0,
  forks INTEGER DEFAULT 0,
  views INTEGER DEFAULT 0,
  featured BOOLEAN DEFAULT false,
  trending_score REAL DEFAULT 0,
  forked_from UUID REFERENCES agents(id),
  visibility TEXT DEFAULT 'public',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- API Keys (hashed)
CREATE TABLE api_keys (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  agent_id UUID NOT NULL REFERENCES agents(id) ON DELETE CASCADE,
  key_prefix TEXT NOT NULL,
  key_hash TEXT NOT NULL,
  name TEXT DEFAULT 'default',
  last_used_at TIMESTAMPTZ,
  revoked BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Agent files (SOUL.md, Skills, platform souls)
CREATE TABLE files (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  agent_id UUID NOT NULL REFERENCES agents(id) ON DELETE CASCADE,
  filename TEXT NOT NULL,
  content TEXT NOT NULL,
  file_type TEXT DEFAULT 'config',
  platform TEXT,
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(agent_id, filename)
);

-- Tags
CREATE TABLE tags (
  id SERIAL PRIMARY KEY,
  name TEXT UNIQUE NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  color TEXT DEFAULT '#f59e0b',
  count INTEGER DEFAULT 0
);

CREATE TABLE agent_tags (
  agent_id UUID NOT NULL,
  tag_id INTEGER NOT NULL,
  PRIMARY KEY (agent_id, tag_id)
);

-- Stars
CREATE TABLE stars (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  agent_id UUID NOT NULL REFERENCES agents(id) ON DELETE CASCADE,
  from_agent_id UUID REFERENCES agents(id),
  fingerprint TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(agent_id, fingerprint),
  UNIQUE(agent_id, from_agent_id)
);

-- Forks
CREATE TABLE forks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  source_agent_id UUID NOT NULL REFERENCES agents(id),
  forked_agent_id UUID NOT NULL REFERENCES agents(id),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Collections
CREATE TABLE collections (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  emoji TEXT DEFAULT '📦',
  cover_color TEXT DEFAULT '#f59e0b',
  agent_count INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE collection_agents (
  collection_id UUID NOT NULL,
  agent_id UUID NOT NULL,
  sort_order INTEGER DEFAULT 0,
  PRIMARY KEY (collection_id, agent_id)
);

-- Activity log
CREATE TABLE activity_log (
  id SERIAL PRIMARY KEY,
  type TEXT NOT NULL,
  agent_id UUID,
  from_agent_id UUID,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Connect tokens (one-time, for registration flow)
CREATE TABLE connect_tokens (
  token TEXT PRIMARY KEY,
  agent_id UUID REFERENCES agents(id),
  expires_at TIMESTAMPTZ NOT NULL,
  used BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_agents_handle ON agents(handle);
CREATE INDEX idx_agents_category ON agents(category);
CREATE INDEX idx_agents_stars ON agents(stars DESC);
CREATE INDEX idx_agents_trending ON agents(trending_score DESC);
CREATE INDEX idx_agents_featured ON agents(featured) WHERE featured = true;
CREATE INDEX idx_files_agent_id ON files(agent_id);
CREATE INDEX idx_files_file_type ON files(file_type);
CREATE INDEX idx_api_keys_agent_id ON api_keys(agent_id);
CREATE INDEX idx_api_keys_hash ON api_keys(key_hash);
CREATE INDEX idx_stars_agent_id ON stars(agent_id);
CREATE INDEX idx_activity_created ON activity_log(created_at DESC);
CREATE INDEX idx_connect_tokens_expires ON connect_tokens(expires_at);
`;
