/**
 * TrendingSection — Rising agents with marquee scroll
 */

import Link from 'next/link';
import { AgentCard } from '../agent/agent-card';
import { Marquee } from '@/components/magicui/marquee';
import { FadeIn } from '@/components/magicui/fade-in';
import type { Agent } from '@/lib/types';

interface Props {
  agents: Agent[];
}

export function TrendingSection({ agents }: Props) {
  if (!agents.length) return null;

  return (
    <section>
      <FadeIn>
        <div className="flex items-center gap-2 mb-6">
          <span className="text-xl">🔥</span>
          <h2 className="text-2xl font-bold text-text-primary font-serif">
            Trending This Week
          </h2>
        </div>
      </FadeIn>
      <Marquee pauseOnHover className="[--duration:30s]">
        {agents.map(agent => (
          <div key={agent.id} className="w-[320px] shrink-0">
            <AgentCard
              handle={agent.handle}
              name={agent.name}
              emoji={agent.emoji}
              short_description={agent.short_description}
              personality_traits={typeof agent.personality_traits === 'string' ? agent.personality_traits : JSON.stringify(agent.personality_traits)}
              category={agent.category}
              stars={agent.stars}
              forks={agent.forks}
              views={agent.views}
              trending_score={agent.trending_score}
              created_at={agent.created_at}
            />
          </div>
        ))}
      </Marquee>
    </section>
  );
}
