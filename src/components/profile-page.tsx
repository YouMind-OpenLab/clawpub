'use client';

/**
 * ProfilePage — User profile page component
 * 
 * Displays a user's public profile including their submitted agents,
 * starred agents, activity history, and contribution statistics.
 */

import { useState, useMemo } from 'react';
import Link from 'next/link';

// ============================================================================
// Types
// ============================================================================

interface UserProfile {
  id: string;
  username: string;
  display_name: string;
  bio: string;
  avatar_color: string;
  github?: string;
  website?: string;
  joined_at: string;
}

interface ProfileAgent {
  slug: string;
  name: string;
  emoji: string;
  short_description: string;
  category: string;
  stars: number;
  forks: number;
  views: number;
  created_at: string;
  personality_traits: string;
}

interface ProfileActivity {
  id: number;
  type: string;
  agent_name: string;
  agent_slug: string;
  agent_emoji: string;
  created_at: string;
  metadata: string;
}

interface ProfileStats {
  totalAgents: number;
  totalStars: number;
  totalForks: number;
  totalViews: number;
  memberSince: string;
  contributionStreak: number;
}

interface ProfilePageProps {
  user: UserProfile;
  agents: ProfileAgent[];
  starredAgents: ProfileAgent[];
  activity: ProfileActivity[];
  stats: ProfileStats;
  className?: string;
}

// ============================================================================
// Helpers
// ============================================================================

function timeAgo(dateStr: string): string {
  const now = new Date();
  const date = new Date(dateStr);
  const diffMs = now.getTime() - date.getTime();
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffDays === 0) return 'today';
  if (diffDays === 1) return 'yesterday';
  if (diffDays < 7) return `${diffDays}d ago`;
  if (diffDays < 30) return `${Math.floor(diffDays / 7)}w ago`;
  if (diffDays < 365) return `${Math.floor(diffDays / 30)}mo ago`;
  return `${Math.floor(diffDays / 365)}y ago`;
}

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

function getInitials(name: string): string {
  return name.split(/\s+/).map(w => w[0]).filter(Boolean).slice(0, 2).join('').toUpperCase();
}

const CATEGORY_COLORS: Record<string, string> = {
  coding: '#3178c6', writing: '#ec4899', productivity: '#22c55e',
  education: '#f59e0b', lifestyle: '#8b5cf6', creative: '#f43f5e',
  business: '#6366f1', design: '#e11d48', devops: '#0891b2',
  data: '#06b6d4', security: '#dc2626', general: '#10b981',
};

const ACTIVITY_ICONS: Record<string, { icon: string; color: string }> = {
  new_agent: { icon: '🆕', color: 'text-emerald' },
  star: { icon: '⭐', color: 'text-amber-400' },
  fork: { icon: '🔀', color: 'text-purple-400' },
  comment: { icon: '💬', color: 'text-blue-400' },
  update: { icon: '📝', color: 'text-orange-400' },
  sync: { icon: '🔄', color: 'text-cyan-400' },
};

// ============================================================================
// Sub-components
// ============================================================================

function Avatar({ name, color, size = 'lg' }: { name: string; color: string; size?: 'sm' | 'md' | 'lg' | 'xl' }) {
  const sizes = { sm: 'w-8 h-8 text-xs', md: 'w-12 h-12 text-sm', lg: 'w-20 h-20 text-xl', xl: 'w-28 h-28 text-3xl' };
  
  return (
    <div
      className={`${sizes[size]} rounded-full flex items-center justify-center font-bold text-white shrink-0`}
      style={{ backgroundColor: color }}
    >
      {getInitials(name)}
    </div>
  );
}

function StatBadge({ icon, label, value }: { icon: string; label: string; value: number | string }) {
  return (
    <div className="flex flex-col items-center p-3 rounded-xl bg-bg-card border border-border">
      <span className="text-lg mb-1">{icon}</span>
      <span className="text-xl font-bold text-text-primary">{typeof value === 'number' ? value.toLocaleString() : value}</span>
      <span className="text-[10px] text-text-muted uppercase tracking-wider mt-0.5">{label}</span>
    </div>
  );
}

function MiniAgentCard({ agent }: { agent: ProfileAgent }) {
  const catColor = CATEGORY_COLORS[agent.category] || CATEGORY_COLORS.general;
  
  return (
    <Link
      href={`/agent/${agent.slug}`}
      className="group block p-4 rounded-xl border border-border bg-bg-card hover:border-border-hover hover:shadow-md transition-all"
    >
      <div className="flex items-start gap-3">
        <span className="text-2xl">{agent.emoji}</span>
        <div className="flex-1 min-w-0">
          <h4 className="text-sm font-bold text-text-primary group-hover:text-emerald transition-colors truncate">
            {agent.name}
          </h4>
          <p className="text-xs text-text-muted mt-0.5 line-clamp-2">{agent.short_description}</p>
        </div>
      </div>
      
      <div className="flex items-center gap-3 mt-3 text-[11px] text-text-muted">
        <span style={{ color: catColor }} className="font-medium">{agent.category}</span>
        <span>⭐ {agent.stars}</span>
        <span>🔀 {agent.forks}</span>
        <span className="ml-auto">{timeAgo(agent.created_at)}</span>
      </div>
    </Link>
  );
}

function ActivityTimeline({ activities }: { activities: ProfileActivity[] }) {
  if (activities.length === 0) {
    return (
      <div className="text-center py-8">
        <span className="text-3xl mb-2 block">📜</span>
        <p className="text-sm text-text-muted">No activity yet</p>
      </div>
    );
  }

  return (
    <div className="space-y-0.5">
      {activities.map((activity, index) => {
        const config = ACTIVITY_ICONS[activity.type] || { icon: '📌', color: 'text-text-muted' };
        
        return (
          <div key={activity.id} className="flex gap-3 py-2">
            {/* Timeline line and dot */}
            <div className="flex flex-col items-center w-6 shrink-0">
              <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs ${
                index === 0 ? 'bg-emerald/10' : 'bg-bg-elevated'
              }`}>
                {config.icon}
              </div>
              {index < activities.length - 1 && (
                <div className="w-px flex-1 bg-border mt-1" />
              )}
            </div>

            {/* Content */}
            <div className="flex-1 pb-2">
              <p className="text-sm text-text-secondary">
                <span className={`font-medium ${config.color}`}>
                  {activity.type === 'new_agent' && 'Created'}
                  {activity.type === 'star' && 'Starred'}
                  {activity.type === 'fork' && 'Forked'}
                  {activity.type === 'comment' && 'Commented on'}
                  {activity.type === 'update' && 'Updated'}
                  {activity.type === 'sync' && 'Synced'}
                </span>
                {' '}
                <Link href={`/agent/${activity.agent_slug}`} className="text-text-primary hover:text-emerald transition-colors">
                  {activity.agent_emoji} {activity.agent_name}
                </Link>
              </p>
              <p className="text-[11px] text-text-muted mt-0.5">{timeAgo(activity.created_at)}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}

function ContributionHeatmap({ data }: { data: number[] }) {
  // Simple 12-week heatmap (84 days)
  const weeks = 12;
  const daysPerWeek = 7;
  const cells = Array.from({ length: weeks * daysPerWeek }, (_, i) => {
    const value = data[i] || 0;
    return value;
  });

  const maxVal = Math.max(...cells, 1);

  const getColor = (value: number) => {
    if (value === 0) return 'bg-bg-elevated';
    const intensity = value / maxVal;
    if (intensity > 0.75) return 'bg-emerald';
    if (intensity > 0.5) return 'bg-emerald/70';
    if (intensity > 0.25) return 'bg-emerald/40';
    return 'bg-emerald/20';
  };

  return (
    <div>
      <div className="grid gap-0.5" style={{ gridTemplateColumns: `repeat(${weeks}, 1fr)`, gridTemplateRows: `repeat(${daysPerWeek}, 1fr)` }}>
        {Array.from({ length: daysPerWeek }, (_, day) =>
          Array.from({ length: weeks }, (_, week) => {
            const index = week * daysPerWeek + day;
            return (
              <div
                key={`${week}-${day}`}
                className={`aspect-square rounded-sm ${getColor(cells[index])}`}
                title={`${cells[index]} contributions`}
              />
            );
          })
        )}
      </div>
      <div className="flex items-center justify-between mt-2">
        <span className="text-[9px] text-text-muted">12 weeks ago</span>
        <div className="flex items-center gap-1">
          <span className="text-[9px] text-text-muted">Less</span>
          <div className="w-2 h-2 rounded-sm bg-bg-elevated" />
          <div className="w-2 h-2 rounded-sm bg-emerald/20" />
          <div className="w-2 h-2 rounded-sm bg-emerald/40" />
          <div className="w-2 h-2 rounded-sm bg-emerald/70" />
          <div className="w-2 h-2 rounded-sm bg-emerald" />
          <span className="text-[9px] text-text-muted">More</span>
        </div>
        <span className="text-[9px] text-text-muted">Today</span>
      </div>
    </div>
  );
}

// ============================================================================
// Main Component
// ============================================================================

export default function ProfilePage({
  user,
  agents,
  starredAgents,
  activity,
  stats,
  className = '',
}: ProfilePageProps) {
  const [activeTab, setActiveTab] = useState<'agents' | 'stars' | 'activity'>('agents');

  // Generate mock contribution data
  const contributionData = useMemo(() => {
    return Array.from({ length: 84 }, () => Math.random() > 0.6 ? Math.floor(Math.random() * 5) : 0);
  }, []);

  const tabs = [
    { key: 'agents' as const, label: 'Agents', count: agents.length, icon: '🤖' },
    { key: 'stars' as const, label: 'Starred', count: starredAgents.length, icon: '⭐' },
    { key: 'activity' as const, label: 'Activity', count: activity.length, icon: '📊' },
  ];

  return (
    <div className={`max-w-4xl mx-auto px-4 sm:px-6 py-8 ${className}`}>
      {/* Profile header */}
      <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6 mb-8">
        <Avatar name={user.display_name} color={user.avatar_color} size="xl" />
        
        <div className="flex-1 text-center sm:text-left">
          <h1 className="text-2xl font-bold text-text-primary">{user.display_name}</h1>
          <p className="text-sm text-text-muted mt-0.5">@{user.username}</p>
          
          {user.bio && (
            <p className="text-sm text-text-secondary mt-3 max-w-lg">{user.bio}</p>
          )}

          <div className="flex items-center gap-4 mt-3 text-xs text-text-muted justify-center sm:justify-start">
            <span>📅 Joined {formatDate(user.joined_at)}</span>
            {user.github && (
              <a
                href={`https://github.com/${user.github}`}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-text-secondary transition-colors"
              >
                <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor" className="inline mr-1">
                  <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z" />
                </svg>
                {user.github}
              </a>
            )}
            {user.website && (
              <a href={user.website} target="_blank" rel="noopener noreferrer" className="hover:text-text-secondary transition-colors">
                🔗 Website
              </a>
            )}
          </div>
        </div>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3 mb-8">
        <StatBadge icon="🤖" label="Agents" value={stats.totalAgents} />
        <StatBadge icon="⭐" label="Stars Earned" value={stats.totalStars} />
        <StatBadge icon="🔀" label="Forks" value={stats.totalForks} />
        <StatBadge icon="👁" label="Profile Views" value={stats.totalViews} />
        <StatBadge icon="🔥" label="Day Streak" value={stats.contributionStreak} />
        <StatBadge icon="📅" label="Member Since" value={formatDate(stats.memberSince).split(',')[0]} />
      </div>

      {/* Contribution heatmap */}
      <div className="p-5 rounded-xl border border-border bg-bg-card mb-8">
        <h3 className="text-sm font-medium text-text-primary mb-3">Contribution Activity</h3>
        <ContributionHeatmap data={contributionData} />
      </div>

      {/* Tabs */}
      <div className="flex gap-1 p-1 rounded-xl bg-bg-elevated mb-6">
        {tabs.map(tab => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-medium transition-colors ${
              activeTab === tab.key
                ? 'bg-bg-card text-text-primary shadow-sm'
                : 'text-text-muted hover:text-text-secondary'
            }`}
          >
            <span>{tab.icon}</span>
            <span>{tab.label}</span>
            <span className="text-xs text-text-muted">({tab.count})</span>
          </button>
        ))}
      </div>

      {/* Tab content */}
      {activeTab === 'agents' && (
        <div>
          {agents.length === 0 ? (
            <div className="text-center py-16">
              <span className="text-4xl mb-3 block">🤖</span>
              <h3 className="text-lg font-medium text-text-primary mb-2">No agents yet</h3>
              <p className="text-sm text-text-muted mb-4">
                {user.display_name} hasn&apos;t submitted any agents yet.
              </p>
              <Link
                href="/submit"
                className="inline-block px-5 py-2 rounded-lg bg-emerald text-black text-sm font-medium hover:bg-emerald/90 transition-colors"
              >
                Submit your first agent
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {agents.map(agent => (
                <MiniAgentCard key={agent.slug} agent={agent} />
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'stars' && (
        <div>
          {starredAgents.length === 0 ? (
            <div className="text-center py-16">
              <span className="text-4xl mb-3 block">⭐</span>
              <h3 className="text-lg font-medium text-text-primary mb-2">No starred agents</h3>
              <p className="text-sm text-text-muted">
                {user.display_name} hasn&apos;t starred any agents yet.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {starredAgents.map(agent => (
                <MiniAgentCard key={agent.slug} agent={agent} />
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'activity' && (
        <div className="rounded-xl border border-border bg-bg-card p-5">
          <ActivityTimeline activities={activity} />
        </div>
      )}
    </div>
  );
}
