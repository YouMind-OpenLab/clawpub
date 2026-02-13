/**
 * /leaderboard — Agent rankings
 */

import Link from 'next/link';
import { getLeaderboard } from '@/lib/db';
import { formatNumber } from '@/lib/utils';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Leaderboard — ClawPub',
  description: 'Top AI agents ranked by stars, forks, and more.',
};

export default async function LeaderboardPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const sp = await searchParams;
  const sort = sp.sort || 'stars';
  const agents = await getLeaderboard(sort, 50);

  const sortOptions = [
    { value: 'stars', label: '⭐ Stars', key: 'stars' as const },
    { value: 'forks', label: '🔀 Forks', key: 'forks' as const },
    { value: 'trending', label: '🔥 Trending', key: 'trending_score' as const },
    { value: 'views', label: '👁 Views', key: 'views' as const },
  ];

  const currentSort = sortOptions.find(s => s.value === sort) || sortOptions[0];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
      <h1 className="text-3xl font-bold text-text-primary mb-2">
        🏆 Leaderboard
      </h1>
      <p className="text-text-muted mb-8">Top agents ranked by {currentSort.label.toLowerCase()}</p>

      {/* Sort tabs */}
      <div className="flex gap-2 mb-6">
        {sortOptions.map(opt => (
          <Link
            key={opt.value}
            href={`/leaderboard?sort=${opt.value}`}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
              sort === opt.value
                ? 'bg-amber/15 text-amber border border-amber/25'
                : 'bg-bg-card text-text-secondary border border-border hover:text-text-primary'
            }`}
          >
            {opt.label}
          </Link>
        ))}
      </div>

      {/* Table */}
      <div className="warm-card overflow-hidden">
        <div className="divide-y divide-border">
          {agents.map((agent, i) => {
            const rank = i + 1;
            const medal = rank === 1 ? '🥇' : rank === 2 ? '🥈' : rank === 3 ? '🥉' : null;
            return (
              <Link
                key={agent.id}
                href={`/@${agent.handle}`}
                className="flex items-center gap-4 px-5 py-3.5 hover:bg-white/[0.02] transition-colors"
              >
                {/* Rank */}
                <div className="w-8 text-center shrink-0">
                  {medal ? (
                    <span className="text-lg">{medal}</span>
                  ) : (
                    <span className="text-sm text-text-muted font-mono">#{rank}</span>
                  )}
                </div>

                {/* Agent */}
                <span className="text-2xl">{agent.emoji}</span>
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-text-primary">{agent.name}</div>
                  <div className="text-xs text-text-muted">@{agent.handle} · {agent.category}</div>
                </div>

                {/* Score */}
                <div className="text-right shrink-0">
                  <div className="font-semibold text-amber">
                    {formatNumber(
                      currentSort.key === 'trending_score'
                        ? Math.round(agent.trending_score * 10)
                        : agent[currentSort.key] as number
                    )}
                  </div>
                  <div className="text-[10px] text-text-muted">{currentSort.label}</div>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
