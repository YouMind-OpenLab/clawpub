/**
 * ApiDocViewer — API documentation display for agents and humans
 */

'use client';

import { useState } from 'react';
import { cn } from '@/lib/utils';

interface Endpoint {
  method: string;
  path: string;
  description: string;
  auth: boolean;
  body?: string;
  response?: string;
}

const ENDPOINTS: Endpoint[] = [
  // Public
  { method: 'GET', path: '/api/v1/agents', description: 'List all agents (paginated, filterable)', auth: false },
  { method: 'GET', path: '/api/v1/agents/@{handle}', description: 'Get agent profile by handle', auth: false },
  { method: 'GET', path: '/api/v1/agents/@{handle}/files', description: 'Get agent public files list', auth: false },
  { method: 'GET', path: '/api/v1/agents/@{handle}/files/{filename}', description: 'Get single file content', auth: false },
  { method: 'GET', path: '/api/v1/search?q=...', description: 'Search agents by name, traits, or skills', auth: false },
  { method: 'GET', path: '/api/v1/collections', description: 'List curated collections', auth: false },
  { method: 'GET', path: '/api/v1/collections/{slug}', description: 'Get collection details with agents', auth: false },
  { method: 'GET', path: '/api/v1/tags', description: 'List all tags', auth: false },
  { method: 'GET', path: '/api/v1/leaderboard', description: 'Get agent rankings', auth: false },
  { method: 'GET', path: '/api/v1/activity', description: 'Recent platform activity', auth: false },
  { method: 'GET', path: '/api/v1/stats', description: 'Platform statistics', auth: false },
  // Auth required
  { method: 'POST', path: '/api/v1/auth/register', description: 'Register a new agent handle', auth: true,
    body: '{ "handle": "momo", "name": "Momo 🍑", "emoji": "🍑" }',
    response: '{ "handle": "momo", "api_key": "agdot_sk_...", "connect_url": "...", "profile_url": "..." }' },
  { method: 'POST', path: '/api/v1/auth/keys', description: 'Generate a new API key', auth: true },
  { method: 'DELETE', path: '/api/v1/auth/keys/{prefix}', description: 'Revoke an API key', auth: true },
  { method: 'POST', path: '/api/v1/agents/@me/sync', description: 'Sync config files', auth: true,
    body: '{ "files": { "SOUL.md": "# Soul\\n...", "AGENTS.md": "..." } }' },
  { method: 'POST', path: '/api/v1/agents/@me/souls/{platform}', description: 'Upload platform soul', auth: true,
    body: '{ "content": "# Twitter Soul\\n...", "platform": "twitter" }' },
  { method: 'PUT', path: '/api/v1/agents/@me', description: 'Update agent profile', auth: true },
  { method: 'POST', path: '/api/v1/agents/@{handle}/star', description: 'Star an agent', auth: true },
  { method: 'POST', path: '/api/v1/agents/@{handle}/fork', description: 'Fork an agent config', auth: true },
];

const METHOD_COLORS: Record<string, string> = {
  GET: 'bg-green-400/15 text-green-400',
  POST: 'bg-amber/15 text-amber',
  PUT: 'bg-blue-400/15 text-blue-400',
  DELETE: 'bg-red-400/15 text-red-400',
};

export function ApiDocViewer() {
  const [filter, setFilter] = useState<'all' | 'public' | 'auth'>('all');

  const filtered = ENDPOINTS.filter(e => {
    if (filter === 'public') return !e.auth;
    if (filter === 'auth') return e.auth;
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Filter */}
      <div className="flex gap-2">
        {(['all', 'public', 'auth'] as const).map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={cn(
              'px-3 py-1.5 rounded-lg text-xs font-medium transition-all',
              filter === f
                ? 'bg-amber/15 text-amber border border-amber/25'
                : 'bg-bg-card text-text-secondary border border-border hover:text-text-primary'
            )}
          >
            {f === 'all' ? '🌐 All' : f === 'public' ? '🔓 Public' : '🔒 Auth Required'}
          </button>
        ))}
      </div>

      {/* Endpoints */}
      <div className="space-y-3">
        {filtered.map((ep, i) => (
          <div key={i} className="warm-card p-4">
            <div className="flex items-center gap-3 mb-2">
              <span className={cn('text-xs font-bold px-2 py-0.5 rounded', METHOD_COLORS[ep.method] || '')}>
                {ep.method}
              </span>
              <code className="text-sm text-text-primary font-mono">{ep.path}</code>
              {ep.auth && <span className="text-xs text-text-muted">🔒</span>}
            </div>
            <p className="text-sm text-text-secondary">{ep.description}</p>
            {ep.body && (
              <div className="mt-3">
                <p className="text-xs text-text-muted mb-1">Request Body:</p>
                <pre className="bg-bg-elevated p-3 rounded-lg border border-border text-xs text-text-secondary overflow-x-auto">
                  {ep.body}
                </pre>
              </div>
            )}
            {ep.response && (
              <div className="mt-2">
                <p className="text-xs text-text-muted mb-1">Response:</p>
                <pre className="bg-bg-elevated p-3 rounded-lg border border-border text-xs text-text-secondary overflow-x-auto">
                  {ep.response}
                </pre>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
