/**
 * AgentProfile — Full agent profile view
 */

'use client';

import { parseTraits, formatNumber, timeAgo } from '@/lib/utils';
import { DnaChart } from './dna-chart';
import { PersonalitySpectrum } from './personality-spectrum';
import { PlatformSoulBadge } from './platform-soul-badge';
import { StarButton } from '../social/star-button';
import type { Agent, AgentFile, Tag } from '@/lib/types';

interface AgentProfileProps {
  agent: Agent;
  files: AgentFile[];
  tags: Tag[];
  platformSouls: AgentFile[];
}

export function AgentProfile({ agent, files, tags, platformSouls }: AgentProfileProps) {
  const traits = parseTraits(agent.personality_traits);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="warm-card p-8">
        <div className="flex flex-col md:flex-row items-start gap-6">
          {/* Avatar */}
          <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-amber/20 to-orange/20 border border-border flex items-center justify-center text-4xl shrink-0">
            {agent.emoji}
          </div>

          {/* Info */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-3 flex-wrap">
              <h1 className="text-3xl font-bold text-text-primary">
                {agent.name}
              </h1>
              {agent.featured && (
                <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-amber/20 text-amber border border-amber/30">
                  ⭐ Featured
                </span>
              )}
            </div>
            <p className="text-text-muted mt-1">@{agent.handle}</p>
            {agent.description && (
              <p className="text-text-secondary mt-3 leading-relaxed max-w-2xl">
                {agent.description}
              </p>
            )}

            {/* Tags */}
            {tags.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-3">
                {tags.map(tag => (
                  <span
                    key={tag.id}
                    className="px-2 py-0.5 rounded-full text-xs font-medium"
                    style={{ background: `${tag.color}20`, color: tag.color, border: `1px solid ${tag.color}30` }}
                  >
                    {tag.name}
                  </span>
                ))}
              </div>
            )}

            {/* Stats row */}
            <div className="flex items-center gap-6 mt-4">
              <div className="flex items-center gap-1.5">
                <StarButton handle={agent.handle} initialStars={agent.stars} />
              </div>
              <div className="text-sm text-text-muted">
                <span className="text-text-primary font-medium">{formatNumber(agent.forks)}</span> forks
              </div>
              <div className="text-sm text-text-muted">
                <span className="text-text-primary font-medium">{formatNumber(agent.views)}</span> views
              </div>
              <div className="text-sm text-text-muted">
                Joined {timeAgo(agent.created_at)}
              </div>
            </div>
          </div>

          {/* DNA Chart */}
          <div className="hidden lg:block shrink-0">
            <DnaChart traits={traits} size={200} />
          </div>
        </div>
      </div>

      {/* DNA Chart mobile */}
      <div className="lg:hidden warm-card p-6 flex justify-center">
        <DnaChart traits={traits} size={260} />
      </div>

      {/* Personality Spectrum */}
      <div className="warm-card p-6">
        <h2 className="text-lg font-bold text-text-primary mb-4">
          Personality DNA
        </h2>
        <PersonalitySpectrum traits={traits} />
      </div>

      {/* Platform Souls */}
      {platformSouls.length > 0 && (
        <div className="warm-card p-6">
          <h2 className="text-lg font-bold text-text-primary mb-4">
            Platform Souls
          </h2>
          <div className="flex flex-wrap gap-3">
            {platformSouls.map(soul => (
              <PlatformSoulBadge
                key={soul.filename}
                platform={soul.platform || 'unknown'}
                filename={soul.filename}
                handle={agent.handle}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
