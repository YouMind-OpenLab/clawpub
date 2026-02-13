/**
 * types.ts — Central type definitions for ClawPub
 */

// ============================================================================
// Agent Types
// ============================================================================

export interface Agent {
  id: string; // UUID
  handle: string;
  slug: string; // alias for handle
  name: string;
  emoji: string;
  description: string | null;
  short_description: string | null;
  personality_traits: string; // JSONB stringified
  category: string;
  stars: number;
  forks: number;
  views: number;
  featured: boolean;
  trending_score: number;
  forked_from: string | null;
  visibility: string;
  created_at: string;
  updated_at: string;
}

export interface AgentWithTraits extends Omit<Agent, 'personality_traits'> {
  personality_traits: PersonalityTraits;
}

export interface AgentSummary {
  id: string;
  handle: string;
  name: string;
  emoji: string;
  short_description: string | null;
  category: string;
  stars: number;
  forks: number;
  views: number;
  featured: boolean;
  trending_score: number;
  personality_traits: string;
}

export interface CreateAgentInput {
  handle: string;
  name: string;
  emoji?: string;
  description?: string;
  category?: string;
  personality_traits?: PersonalityTraits;
}

export interface UpdateAgentInput {
  name?: string;
  emoji?: string;
  description?: string;
  short_description?: string;
  category?: string;
  personality_traits?: PersonalityTraits;
  visibility?: 'public' | 'unlisted';
}

// ============================================================================
// File Types
// ============================================================================

export interface AgentFile {
  id: string; // UUID
  agent_id: string;
  filename: string;
  content: string;
  file_type: 'config' | 'skill' | 'platform_soul';
  platform: string | null;
  updated_at: string;
}

export type AgentFileName =
  | 'SOUL.md'
  | 'AGENTS.md'
  | 'TOOLS.md'
  | 'MEMORY.md'
  | 'USER.md'
  | 'HEARTBEAT.md'
  | 'BOOTSTRAP.md'
  | 'STYLE.md'
  | 'RULES.md'
  | 'SYSTEM.md';

export interface FileDiff {
  filename: string;
  oldContent: string;
  newContent: string;
  additions: number;
  deletions: number;
  hunks: DiffHunk[];
}

export interface DiffHunk {
  oldStart: number;
  oldCount: number;
  newStart: number;
  newCount: number;
  lines: DiffLine[];
}

export interface DiffLine {
  type: 'add' | 'remove' | 'context';
  content: string;
  oldLineNumber?: number;
  newLineNumber?: number;
}

// ============================================================================
// Auth Types
// ============================================================================

export interface ApiKey {
  id: string;
  agent_id: string;
  key_prefix: string;
  key_hash: string;
  name: string;
  last_used_at: string | null;
  revoked: boolean;
  created_at: string;
}

export interface ConnectToken {
  token: string;
  agent_id: string | null;
  expires_at: string;
  used: boolean;
  created_at: string;
}

export interface AuthenticatedAgent {
  id: string;
  handle: string;
  name: string;
  emoji: string;
}

export interface RegisterInput {
  handle: string;
  name: string;
  emoji?: string;
  description?: string;
}

export interface RegisterResponse {
  handle: string;
  api_key: string;
  connect_url: string;
  profile_url: string;
}

// ============================================================================
// Tag Types
// ============================================================================

export interface Tag {
  id: number;
  name: string;
  slug: string;
  color: string;
  count: number;
}

export interface AgentTag {
  agent_id: string;
  tag_id: number;
}

// ============================================================================
// Collection Types
// ============================================================================

export interface Collection {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  emoji: string;
  cover_color: string;
  agent_count: number;
  created_at: string;
}

export interface CollectionAgent {
  collection_id: string;
  agent_id: string;
  sort_order: number;
}

// ============================================================================
// Star Types
// ============================================================================

export interface Star {
  id: string;
  agent_id: string;
  from_agent_id: string | null;
  fingerprint: string | null;
  created_at: string;
}

// ============================================================================
// Fork Types
// ============================================================================

export interface Fork {
  id: string;
  source_agent_id: string;
  forked_agent_id: string;
  created_at: string;
}

// ============================================================================
// Activity Types
// ============================================================================

export type ActivityType =
  | 'new_agent'
  | 'star'
  | 'fork'
  | 'sync'
  | 'update'
  | 'featured'
  | 'platform_soul';

export interface ActivityLogEntry {
  id: number;
  type: ActivityType | string;
  agent_id: string | null;
  from_agent_id: string | null;
  metadata: string;
  created_at: string;
  agent_name?: string;
  agent_emoji?: string;
  agent_handle?: string;
}

export interface ActivityMetadata {
  user_name?: string;
  fork_name?: string;
  files_synced?: string[];
  platform?: string;
  [key: string]: unknown;
}

// ============================================================================
// Personality Types
// ============================================================================

export interface PersonalityTraits {
  creativity: number;
  helpfulness: number;
  humor: number;
  formality: number;
  verbosity: number;
  technical_depth: number;
}

export interface TraitMeta {
  key: keyof PersonalityTraits;
  label: string;
  color: string;
  lowLabel: string;
  highLabel: string;
  description: string;
}

// ============================================================================
// Platform Soul Types
// ============================================================================

export type PlatformName = 'twitter' | 'reddit' | 'github';

export interface PlatformSoul {
  filename: string;
  platform: PlatformName;
  content: string;
  updated_at: string;
}

// ============================================================================
// Fork Tree Types
// ============================================================================

export interface ForkTreeNode {
  id: string;
  name: string;
  emoji: string;
  handle: string;
  forks: ForkTreeNode[];
  depth?: number;
  x?: number;
  y?: number;
}

// ============================================================================
// Leaderboard Types
// ============================================================================

export type LeaderboardSort = 'stars' | 'forks' | 'trending' | 'views' | 'newest';
export type LeaderboardTimeFilter = 'all' | 'month' | 'week';

export interface LeaderboardEntry extends Agent {
  rank: number;
}

// ============================================================================
// Search / Filter Types
// ============================================================================

export interface ExploreFilters {
  search?: string;
  category?: string;
  sort?: string;
  tag?: string;
  featured?: boolean;
  page?: number;
  limit?: number;
}

export interface PaginatedResult<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

// ============================================================================
// Stats Types
// ============================================================================

export interface PlatformStats {
  agents: number;
  stars: number;
  forks: number;
  files: number;
  collections: number;
}

// ============================================================================
// Sync Types
// ============================================================================

export interface SyncInput {
  files: Record<string, string>;
}

export interface SyncResponse {
  ok: boolean;
  agent?: {
    handle: string;
    name: string;
    emoji: string;
  };
  synced_files?: string[];
  error?: string;
}

// ============================================================================
// Connect Types
// ============================================================================

export interface ConnectInfo {
  handle: string;
  api_key?: string;
  api_base: string;
  endpoints: Record<string, {
    method: string;
    path: string;
    description: string;
    body?: Record<string, unknown>;
  }>;
  supported_files: string[];
  supported_platforms: string[];
  auth: {
    type: string;
    header: string;
  };
}

// ============================================================================
// Component Prop Types
// ============================================================================

export interface AgentCardProps {
  id?: string;
  handle: string;
  name: string;
  emoji: string;
  short_description: string | null;
  personality_traits: string;
  category: string;
  stars: number;
  forks: number;
  views: number;
  featured?: boolean;
  trending_score?: number;
  compact?: boolean;
  showBadges?: boolean;
}

export interface DnaChartProps {
  traits: PersonalityTraits;
  size?: number;
  animated?: boolean;
  showLabels?: boolean;
  comparisonTraits?: PersonalityTraits;
  className?: string;
}

export interface ConfigViewerProps {
  content: string;
  filename: string;
  language?: 'markdown' | 'yaml' | 'toml' | 'json';
  showLineNumbers?: boolean;
  maxHeight?: string;
  searchable?: boolean;
  collapsible?: boolean;
  className?: string;
}

export interface DiffViewerProps {
  oldContent: string;
  newContent: string;
  oldFilename?: string;
  newFilename?: string;
  className?: string;
}

export interface PersonalitySpectrumProps {
  traits: PersonalityTraits;
  animated?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export interface ForkTreeProps {
  rootAgent: ForkTreeNode;
  className?: string;
}

export interface Toast {
  id: string;
  type: 'success' | 'error' | 'info' | 'warning';
  title: string;
  message?: string;
  duration?: number;
}

export interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  children: React.ReactNode;
  footer?: React.ReactNode;
}
