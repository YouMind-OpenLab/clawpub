/**
 * AgentCard — Profile card for agent summaries (LinkedIn-style)
 * Warm Pub theme with amber accents
 */

'use client';

import Link from 'next/link';
import { useMemo } from 'react';
import { cn, formatNumber, parseTraits } from '@/lib/utils';
import { isWithinDays } from '@/lib/utils/time';
import { TRAIT_META } from '@/lib/constants';

interface AgentCardProps {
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
  created_at?: string;
  compact?: boolean;
}

/** Mini DNA chart for card corner */
function MiniDna({ traits }: { traits: ReturnType<typeof parseTraits> }) {
  const size = 40;
  const center = size / 2;
  const radius = 14;
  const traitKeys = TRAIT_META.map(t => t.key);

  const points = traitKeys.map((key, i) => {
    const angle = (Math.PI * 2 * i) / traitKeys.length - Math.PI / 2;
    const value = (traits[key] || 50) / 100;
    const x = center + radius * value * Math.cos(angle);
    const y = center + radius * value * Math.sin(angle);
    return `${x},${y}`;
  }).join(' ');

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="opacity-60">
      <polygon points={points} fill="rgba(245,158,11,0.2)" stroke="#f59e0b" strokeWidth="1" />
    </svg>
  );
}

export function AgentCard({
  handle,
  name,
  emoji,
  short_description,
  personality_traits,
  category,
  stars,
  forks,
  views,
  featured,
  trending_score,
  created_at,
  compact,
}: AgentCardProps) {
  const traits = useMemo(() => parseTraits(personality_traits), [personality_traits]);
  const isNew = created_at ? isWithinDays(created_at, 7) : false;
  const isTrending = (trending_score || 0) > 6;

  if (compact) {
    return (
      <Link
        href={`/@${handle}`}
        className="flex items-center gap-3 px-4 py-3 warm-card group"
      >
        <span className="text-2xl">{emoji}</span>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="font-medium text-text-primary group-hover:text-amber transition-colors">{name}</span>
            <span className="text-xs text-text-muted">@{handle}</span>
          </div>
          {short_description && (
            <p className="text-xs text-text-secondary truncate mt-0.5">{short_description}</p>
          )}
        </div>
        <div className="flex items-center gap-3 text-xs text-text-muted">
          <span>⭐ {formatNumber(stars)}</span>
          <span>🔀 {formatNumber(forks)}</span>
        </div>
      </Link>
    );
  }

  return (
    <Link href={`/@${handle}`} className="block warm-card p-5 group transition-shadow duration-300 hover:shadow-[0_0_30px_rgba(245,158,11,0.12)]">
      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3">
          <span className="text-3xl">{emoji}</span>
          <div>
            <h3 className="font-semibold text-text-primary group-hover:text-amber transition-colors text-base">
              {name}
            </h3>
            <p className="text-xs text-text-muted">@{handle}</p>
          </div>
        </div>
        <MiniDna traits={traits} />
      </div>

      {/* Description */}
      {short_description && (
        <p className="text-sm text-text-secondary leading-relaxed mb-4 line-clamp-2">
          {short_description}
        </p>
      )}

      {/* Badges */}
      <div className="flex items-center gap-2 mb-3">
        <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-amber-dim text-amber border border-border">
          {category}
        </span>
        {featured && (
          <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-amber/20 text-amber">
            ⭐ Featured
          </span>
        )}
        {isNew && (
          <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-orange-dim text-orange">
            🆕 New
          </span>
        )}
        {isTrending && (
          <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-orange-dim text-orange">
            🔥 Trending
          </span>
        )}
      </div>

      {/* Stats */}
      <div className="flex items-center gap-4 text-xs text-text-muted pt-3 border-t border-border">
        <span className="flex items-center gap-1">⭐ {formatNumber(stars)}</span>
        <span className="flex items-center gap-1">🔀 {formatNumber(forks)}</span>
        <span className="flex items-center gap-1">👁 {formatNumber(views)}</span>
      </div>
    </Link>
  );
}
